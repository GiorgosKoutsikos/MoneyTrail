from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from sqlalchemy.orm import Session
from app.database import Base, SessionLocal, engine, get_db
from app import models
from app import schemas

#Δημιουργία πινάκων στην PostgreSQL.
Base.metadata.create_all(bind=engine)


#Λίστα με προεπιλεγμένες κατηγορίες
DEFAULT_CATEGORIES = [
    {"name": "Supermarket", "color": "#10B981"},
    {"name": "Λογαριασμοί", "color": "#6366F1"},
    {"name": "Βενζίνη", "color": "#3B82F6"},
    {"name": "Αγορές", "color": "#F59E0B"},
    {"name": "Διάφορα", "color": "#EF4444"}
]

@asynccontextmanager
async def lifespan(app: FastAPI):
    db = SessionLocal()

    try:
        #Ελέγχος πίνακα categories αν είναι άδειος
        if db.query(models.Category).count() == 0:
            for i in DEFAULT_CATEGORIES:
                #Ξεπακετάρει το λεξικό και ετοιμάζει την εγγραφή για τη βάση
                db.add(models.Category(**i))

                db.commit()

    finally:
        db.close()

        yield #Το FastAPI να ξεκινάει κανονικά

app = FastAPI(title="MoneyTrail API", lifespan=lifespan)

@app.get("/")
def root():
    return {"status": "ok"}

@app.get("/categories", response_model=list[schemas.CategoryRead])
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()
