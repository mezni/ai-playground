
# Work OS Starter

A reusable full-stack foundation for building project management,
workflow, and business applications.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Lucide React

### Backend
- Python
- FastAPI
- uv

## Repository Structure

```text
work-os-starter/
├── frontend/
├── backend/
├── docs/
│   ├── baseline/
│   ├── architecture/
│   └── development/
├── scripts/
├── .gitignore
└── README.md
```

## Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
uv sync
uv run uvicorn work_os_api.main:app --reload --port 8000
```

## API Documentation

When the backend is running:

http://localhost:8000/docs

