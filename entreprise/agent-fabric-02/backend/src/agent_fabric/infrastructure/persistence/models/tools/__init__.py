"""SQLAlchemy ORM models for the Tool Registry.

These models map to PostgreSQL tables and enforce referential integrity,
tenant isolation, and lifecycle constraints. They are separate from the
Core domain entities (which are dataclasses) and the Application services.
"""
