from contextlib import asynccontextmanager
from fastapi import  FastAPI
from app.database import Base, SessionLocal, engine
from app import models
from app.routers import categories, expenses, analytics
from fastapi.middleware.cors import CORSMiddleware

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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#Σύνδεση όλων των endpoints του categories
app.include_router(categories.router)
app.include_router(expenses.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"status": "ok"}
