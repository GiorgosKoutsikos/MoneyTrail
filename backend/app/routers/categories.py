from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

#Δημιουργεί ξεχωριστό router με πρόθεμα /categories
router = APIRouter(prefix="/categories", tags=["Categories"])

@router.get("/", response_model=list[schemas.CategoryRead])
def get_all_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).order_by(models.Category.name).all()

@router.post("/", response_model=schemas.CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db)):

    result = db.query(models.Category).filter(models.Category.name == category.name).first()
    if result:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category already exists")

    #Μετατρέπει τα επικυρωμένα δεδομένα σε λεξικό(model_dump) και φτιάχνει νέο αντικείμενο βάσης
    new = models.Category(**category.model_dump())

    db.add(new)
    db.commit()
    db.refresh(new)
    return new

@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, db: Session = Depends(get_db)):

    result = db.query(models.Category).filter(models.Category.id == category_id).first()
    if result is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category does not exist")

    expenses = db.query(models.Expense).filter(models.Expense.category_id == category_id).first()

    if expenses:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete category with existing expenses")

    db.delete(result)
    db.commit()

@router.put("/{category_id}", response_model=schemas.CategoryRead)
def update_category(category_id: int, category_data: schemas.CategoryUpdate, db: Session = Depends(get_db)):
    category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if category is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category does not exist")

    #Μετατρέπει τα δεδομένα σε dictionary, κρατώντας ΜΟΝΟ όσα πεδία έστειλε ο χρήστης
    update_fields = category_data.model_dump(exclude_unset=True)

    if "name" in update_fields:
         exists =
         db.query(models.Category).filter(models.Category.name == update_fields["name"], models.Category.id != category_id, #Ελέγχει αν υπάρχει κάποια άλλη κατηγορία (id != category_id) με το ίδιο όνομα, εξαιρώντας την τρέχουσα.
                                          ).first()

    if exists:
            raise HTTPException(status_code=400, detail="Category name already exists")

    #Ενημερώνει δυναμικά ένα-ένα τα πεδία του εξόδου με τις νέες τιμές
    for key, value in update_fields.items():
         setattr(category, key, value)

    db.commit()
    db.refresh(category)
    return category
