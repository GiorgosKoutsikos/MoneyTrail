# MoneyTrail

A full-stack personal expense tracking web application built with **React**, **FastAPI**, and **PostgreSQL**. MoneyTrail provides daily, monthly, and yearly spending analytics with budget progress tracking and historical data preservation.

---

## Screenshots

### Dashboard Overview

![Dashboard Overview](./docs/Dashboard.png)

### Daily Spending & Transactions

![Daily Spending Breakdown](./docs/Daily.png)

### New Expense Modal

![New Expense Modal](./docs/Expense.png)

### Yearly Spending Overview

![Yearly Spending Overview](./docs/Yearly.png)

---

## Features

- **Daily Expense Tracking:** View expenses filtered by a specific selected date (`DD/MM/YYYY` display format), with automatic date synchronization when adding new transactions.
- **Category & Budget Management:** Create custom spending categories with color coding and budget limits, visualized via interactive progress bars.
- **Soft-Delete (Archiving) Architecture:** Deleting a category archives it (`is_active = False`) rather than permanently removing it keeping active views clean while preserving historical breakdowns and charts for past dates, with automatic reactivation if recreated under the same name.
- **Interactive Data Visualizations:**
  - **Monthly KPI Summary:** Total monthly spending, previous month comparison, and percentage change.
  - **Daily Spending Breakdown:** Pie/donut chart showing category distribution for the selected day.
  - **Yearly Spending Overview:** Monthly bar chart tracking total spending across the year.
- **Full CRUD Operations:** Add, edit, and delete both expenses and categories with real-time UI updates.

---

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Recharts, Axios
- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic
- **Database:** PostgreSQL

---

## Project Structure

```text
MoneyTrail/
├── backend/
│   ├── app/
│   │   ├── routers/         # API endpoints
│   │   │   ├── analytics.py
│   │   │   ├── categories.py
│   │   │   └── expenses.py
│   │   ├── services/        # Business logic
│   │   ├── database.py      # PostgreSQL connection & session setup
│   │   ├── main.py          # FastAPI application entry point
│   │   ├── models.py        # SQLAlchemy database models
│   │   └── schemas.py       # Pydantic request/response schemas
│   ├── tests/               # Backend tests
│   └── requirements.txt
│
├── docs/                    # Screenshots for documentation
│   ├── Daily.png
│   ├── Dashboard.png
│   ├── Expense.png
│   └── Yearly.png
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Static assets
│   │   ├── api.js           # Axios API client
│   │   ├── App.css
│   │   ├── App.jsx          # Main application state & UI
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```
