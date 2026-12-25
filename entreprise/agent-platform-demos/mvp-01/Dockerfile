FROM ghcr.io/astral-sh/uv:python3.12-bookworm-slim
WORKDIR /app
COPY pyproject.toml ./
RUN uv sync --no-dev --no-install-project
COPY . .
ENV PATH="/app/.venv/bin:$PATH"
CMD ["uv", "run", "--no-sync", "uvicorn", "platform_core.api:app", "--host", "0.0.0.0", "--port", "8000"]
