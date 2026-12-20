# Wasl API Documentation

## Overview

Wasl exposes a REST API implemented with FastAPI.

## API Version

/api/v1

## API Modules

- Projects
- Requirements
- Architecture
- Security
- Cost Estimation
- Documents

## Conventions

- RESTful resource-oriented endpoints.
- JSON request and response bodies.
- UUIDs for internal resource identifiers.
- ISO 8601 dates and timestamps.
- Pydantic schemas for request validation.
- Consistent HTTP status codes.
- Pagination for collection endpoints.

## Error Response

Errors should use a consistent structure:

{
  "detail": "Project not found"
}
