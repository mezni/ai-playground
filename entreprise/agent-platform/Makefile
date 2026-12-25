.PHONY: up down logs backend-check frontend-build
up:
	docker compose up --build
down:
	docker compose down
logs:
	docker compose logs -f
backend-check:
	cd backend && uv run ruff check . && uv run pytest
frontend-build:
	cd frontend && npm run build
