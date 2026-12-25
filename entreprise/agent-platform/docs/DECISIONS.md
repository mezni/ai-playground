# Architecture Decisions

## ADR-001 — Modular monolith
The initial Control Plane is one FastAPI application organized by business modules. Split services only when justified by isolation, scaling or operational requirements.

## ADR-002 — UI-first incremental delivery
Build portal screens before wiring every screen to live APIs. Keep demo data separate from API clients and domain logic.

## ADR-003 — uv for Python management
Use uv for Python dependency resolution, environments, locking and execution. Do not use pip as the project workflow.

## ADR-004 — Docker-first local infrastructure
Docker Compose provides local application services and PostgreSQL. Add distributed infrastructure only when a concrete requirement exists.
