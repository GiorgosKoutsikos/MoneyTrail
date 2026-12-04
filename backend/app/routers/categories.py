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
