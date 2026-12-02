from decimal import Decimal
from sqlalchemy import Date, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(50), unique=True)
    color: Mapped[str] = mapped_column(String(7), default="3B82F6")
    monthly_limit: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)

    expenses: Mapped[list["Expense"]] = relationship(back_populates="category")
