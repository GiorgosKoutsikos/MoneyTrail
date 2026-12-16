# MoneyTrail

A full-stack personal expense tracking web application built with **React**, **FastAPI**, and **PostgreSQL**. MoneyTrail provides daily, monthly, and yearly spending analytics with budget progress tracking and historical data preservation.

---

## Features

- **Daily Expense Tracking:** View expenses filtered by a specific selected date (`DD/MM/YYYY` display format), with automatic date synchronization when adding new transactions.
- **Category & Budget Management:** Create custom spending categories with color coding and budget limits, visualized via interactive progress bars.
- **Soft-Delete (Archiving) Architecture:** Deleting a category archives it (`is_active = False`) rather than permanently removing it, keeping active views clean while preserving historical breakdowns and charts for past dates.
- **Interactive Data Visualizations:**
  - **Daily Spending Breakdown:** Pie/donut chart showing category distribution for the selected day.
  - **Yearly Spending Overview:** Monthly bar chart tracking total spending across the year.
- **Full CRUD Operations:** Add, edit, and delete both expenses and categories with real-time UI updates.

---

## Tech Stack

### Frontend

- **React** (Vite)
- **Tailwind CSS** (Responsive UI & styling)
- **Lucide React** (Icons)
- **Recharts** (Data visualizations)

### Backend

- **Python 3.10+**
- **FastAPI** (RESTful API)
- **SQLAlchemy 2.0** (ORM)
- **PostgreSQL** (`psycopg`)

---

## Project Structure

```text
MoneyTrail/
├── backend/
│   └── app/
│       ├── routers/          # API endpoints (expenses, categories, stats)
│       ├── database.py       # PostgreSQL connection & session setup
│       ├── models.py         # SQLAlchemy ORM models (Category, Expense)
│       ├── schemas.py        # Pydantic validation schemas
│       └── main.py           # FastAPI entry point & CORS config
├── frontend/
│   ├── src/
│   │   └── App.jsx           # Main dashboard UI & state management
│   └── package.json
└── README.md
```
