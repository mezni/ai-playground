from fastapi import FastAPI

app = FastAPI(
    title="Foundry API",
    description="Foundry Agent Execution Platform API",
    version="0.1.0",
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "healthy"}
