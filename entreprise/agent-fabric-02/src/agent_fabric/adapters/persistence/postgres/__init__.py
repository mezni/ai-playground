"""PostgreSQL persistence adapters.

Import concrete modules explicitly (for example ``engine`` or ``unit_of_work``).
Keeping this package initializer side-effect free prevents database connections
from being created merely by importing ORM models or repository helpers.
"""
