# Project Manager
Requirements: Python 3.10+, Node 20+, Docker.

## Database
    docker compose up -d

## Backend (http://localhost:8000/docs)
    cd backend
    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env
    alembic upgrade head
    uvicorn app.main:app --reload

## Frontend (http://localhost:5173)
    cd frontend
    npm install
    cp .env.example .env
    npm run dev

## After changing a model
    alembic revision --autogenerate -m "describe change"
    alembic upgrade head

The database password is for local development only. There is no authentication yet.
