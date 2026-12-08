# Security Event Contract: Platform & Security

**Purpose**: Define the interface for security event logging and retrieval.

## Log Security Event

**Request**:
```
POST /api/security/events/log
Authorization: Bearer <token>
{
  "event_type": "string (required)",
  "severity": "string (required) - one of: low, medium, high, critical",
  "details": "object (optional)",
  "source_ip": "string (optional)",
  "user_agent": "string (optional)"
}
```

**Response (Success)**:
```
202 Accepted
{
  "event_id": "UUID",
  "message": "Security event logged successfully"
}
```

## Get Security Events (Paginated)

**Request**:
```
GET /api/security/events?type=string&severity=string&start=timestamp&end=timestamp&page=integer&limit=integer
Authorization: Bearer <token>
```

**Query Parameters**:
- `event_type`: Filter by event type
- `severity`: Filter by severity level
- `start`: Start timestamp (ISO 8601)
- `end`: End timestamp (ISO 8601)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 50)

**Response (Success)**:
```
200 OK
{
  "events": [
    {
      "id": "UUID",
      "user_id": "UUID (nullable)",
      "event_type": "string",
      "severity": "string",
      "timestamp": "ISO 8601",
      "details": "object",
      "source_ip": "string (nullable)",
      "user_agent": "string (nullable)"
    }
  ],
  "total": "integer",
  "page": "integer",
  "total_pages": "integer"
}
```

## Get Security Event by ID

**Request**:
```
GET /api/security/events/{event_id}
Authorization: Bearer <token>
```

**Response (Success)**:
```
200 OK
{
  "id": "UUID",
  "user_id": "UUID (nullable)",
  "event_type": "string",
  "severity": "string",
  "timestamp": "ISO 8601",
  "details": "object",
  "source_ip": "string (nullable)",
  "user_agent": "string (nullable)"
}
```

**Response (Not Found)**:
```
404 Not Found
{
  "error": "event_not_found",
  "message": "Security event not found"
}