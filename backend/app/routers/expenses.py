from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session, joinedload
from datetime import date
from sqlalchemy import extract

from app.database import get_db
from app import models, schemas


router = APIRouter(prefix="/expenses", tags=["Expenses"])

@router.get("/", response_model=list[schemas.ExpenseRead])
def get_expense(year: int | None = None, month: int | None = None, category_id: int | None = None, db: Session = Depends(get_db) ):

    #Φορτώνει μαζί την κατηγορία κάθε εξόδου για μέγιστη ταχύτητα
    query = db.query(models.Expense).options(joinedload(models.Expense.category))

    if year is not None:
        query = query.filter(extract("year", models.Expense.expense_date) == year)

    if month is not None:
        query = query.filter(extract("month", models.Expense.expense_date) == month)

    if category_id is not None:
        query = query.filter(models.Expense.category_id == category_id)

    #Ταξινομεί από το πιο πρόσφατο έξοδο στο πιο παλιό
    return query.order_by(models.Expense.expense_date.desc(), models.Expense.id.desc()).all()

@router.post("/", response_model=schemas.ExpenseRead, status_code=status.HTTP_201_CREATED)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):

    query = db.query(models.Category).filter(models.Category.id == expense.category_id).first()
    if not query:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    #Μετατρέπει τα επικυρωμένα δεδομένα σε λεξικό(model_dump) και φτιάχνει νέο αντικείμενο βάσης
    new = models.Expense(**expense.model_dump())

    db.add(new)
    db.commit()
    db.refresh(new)
    return new

@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: int, db:Session = Depends(get_db)):

    query = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not query:
         raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category does not exist")

    db.delete(query)
    db.commit()

@router.put("/{expense_id}", response_model=schemas.ExpenseRead)
def update_expense(expense_id: int, expense_data: schemas.ExpenseUpdate, db: Session = Depends(get_db)):
    expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not expense:
              raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense does not exist")

    #Μετατρέπει τα δεδομένα σε dictionary, κρατώντας ΜΟΝΟ όσα πεδία έστειλε ο χρήστης
    update_fields = expense_data.model_dump(exclude_unset=True)

    if "category_id" in update_fields:
         category = (
              db.query(models.Category).filter(models.Category.category_id == update_fields["category_id"]).first()
         )

         if not category:
            raise HTTPException(status_code=404, detail="Category not found")

    #Ενημερώνει δυναμικά ένα-ένα τα πεδία του εξόδου με τις νέες τιμές
    for key, value in update_fields.items():
        setattr(expense, key, value)

    db.commit()
    db.refresh(expense)
    return expense
