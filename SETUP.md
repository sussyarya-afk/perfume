# SETUP.md — Local & PostgreSQL Setup Guide

## Prerequisites

- **Node.js:** v20+ (verified on v24.16.0)
- **Python:** 3.12+ (verified on 3.13.9)
- **PostgreSQL:** 15 or 18 (optional for immediate local preview; Django falls back to `db.sqlite3` automatically if `DB_PASSWORD` is blank)

---

## 1. Backend Setup (`backend/`)

```powershell
cd backend
pip install -r requirements.txt
```

### Option A — Quick Local Preview (Automatic SQLite Fallback)
`backend/.env` is preconfigured with safe development defaults. Run:
```powershell
python manage.py migrate
python manage.py seed_nextora
python manage.py runserver 8000
```

### Option B — Connect Local PostgreSQL 15/18
1. Create the database in `psql`:
   ```sql
   CREATE DATABASE nextora_parfums;
   ```
2. Edit `backend/.env` and set your PostgreSQL password and optional Razorpay test keys:
   ```env
   DB_ENGINE=postgresql
   DB_NAME=nextora_parfums
   DB_USER=postgres
   DB_PASSWORD=your_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   FORCE_POSTGRES=True

   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxx
   ```
3. Migrate and seed PostgreSQL:
   ```powershell
   python manage.py migrate
   python manage.py seed_nextora
   python manage.py runserver 8000
   ```

---

## 2. Frontend Setup (`frontend/`)

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 3. Optional Local Demo Accounts

To create demo accounts locally, set `DEMO_CUSTOMER_PASSWORD` and `DEMO_ADMIN_PASSWORD` in `backend/.env` before running `python manage.py seed_nextora`. The customer email is `guest@nextoraparfums.local` and the staff email is `atelier@nextoraparfums.local`. Sign in with the passwords you configured.

Use `python manage.py seed_nextora --catalog-only` on hosted deployments.
