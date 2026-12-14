from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict

class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    color: str = Field(default="#3B82F6", pattern="^#[0-9A-Fa-f]{6}$")
    monthly_limit: Decimal | None = Field(default=None, gt=0)

class CategoryCreate(CategoryBase):
    pass

class CategoryRead(CategoryBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class ExpenseBase(BaseModel):
    amount: Decimal = Field(..., gt=0, max_digits=10, decimal_places=2)
    expense_date: date
    note: str | None = Field(default=None, max_length=200)
    category_id: int

class ExpenseCreate(ExpenseBase):
    pass

class ExpenseRead(ExpenseBase):
    id: int
    category: CategoryRead #Επιστρέφει ολόκληρο το αντικείμενο της κατηγορίας (όνομα, χρώμα, όριο) αντί μόνο για το id της
    model_config = ConfigDict(from_attributes=True)

class CategoryUpdate(BaseModel):
    name: str | None = None
    color: str | None = None
    monthly_limit: float | None = None

class ExpenseUpdate(BaseModel):
    amount: float | None = None
    expense_date: date | None = None
    note: str | None = None
    category_id: int | None = None
