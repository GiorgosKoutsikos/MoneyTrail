from fastapi import Depends, APIRouter, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas

#Δημιουργεί ξεχωριστό router με πρόθεμα /categories
router = APIRouter(prefix="/categories", tags=["Categories"])

@router.get("/", response_model=list[schemas.CategoryRead])
def get_all_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).order_by(models.Category.name).all()
