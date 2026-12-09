from fastapi import Depends, APIRouter
from sqlalchemy import extract, func, and_
from sqlalchemy.orm import Session
from datetime import date

from app.database import get_db
from app import models

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/monthly-summary")
def monthly_summary(year: int | None = None, month: int | None = None, db: Session = Depends(get_db)):

    if year is None:
        year = date.today().year

    if month is None:
        month = date.today().month

    total_spent = db.query(func.coalesce(func.sum(models.Expense.amount), 0)).filter(
        extract("year", models.Expense.expense_date) == year,
        extract("month", models.Expense.expense_date) == month).scalar()

    if month == 1:
        prev_month = 12
        prev_year = year - 1
    else:
        prev_month = month - 1
        prev_year = year

    prev_total = db.query(func.coalesce(func.sum(models.Expense.amount), 0)).filter(
        extract("year", models.Expense.expense_date) == prev_year,
        extract("month", models.Expense.expense_date) == prev_month
    ).scalar()

    if prev_total > 0:
        percentage_change = round(float(((total_spent - prev_total) / prev_total) * 100), 1)
    elif prev_total == 0:
        percentage_change = None

    return {
        "year": year,
        "month": month,
        "total_spent": total_spent,
        "prev_total": prev_total,
        "percentage_change": percentage_change
    }

@router.get("/by-category")
def get_categories(year: int | None = None, month: int | None = None, db: Session = Depends(get_db)):

    if year is None:
        year = date.today().year

    if month is None:
        month = date.today().month

    #Ενώνει όλες τις κατηγορίες με τα έξοδα του συγκεκριμένου μήνα
    query = db.query(models.Category.id,
                     models.Category.name,
                     models.Category.color,
                     models.Category.monthly_limit,
                     func.coalesce(func.sum(models.Expense.amount), 0).label("spent") #Άθροισμα εξόδων (ή 0 αν είναι κενό)
                     ).outerjoin( #Ενώνει όλες τις κατηγορίες (και όσες έχουν 0€)
                         models.Expense,
                         and_( #Ταίριασμα μόνο για τα έξοδα της κατηγορίας, του έτους και του μήνα
                             models.Expense.category_id == models.Category.id,
                             extract("year", models.Expense.expense_date) == year,
                             extract("month", models.Expense.expense_date) == month
                         )
                         #Ομαδοποιεί ανά κατηγορία για να βγει ένα σύνολο για καθεμία
                     ).group_by(models.Category.id).all()

    result = []
    for q in query:
        remaining = (q.monthly_limit - q.spent) if q.monthly_limit is not None else None
        result.append({
            "category_id": q.id,
            "name": q.name,
            "color": q.color,
            "monthly_limit": q.monthly_limit,
            "spent": q.spent,
            "remaining": remaining
        })

    return result
