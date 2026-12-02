from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

SQL_ALCHEMY_DATABASE_URL = "postgresql+psycopg://postgres:postgres@localhost:5432/moneytrail"

#Επικοινωνία με τη βάση δεδομένων
engine = create_engine(SQL_ALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()

    try:
      yield db

    finally:
       db.close()
