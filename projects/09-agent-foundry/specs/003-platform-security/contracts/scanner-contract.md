# Scanner Contract: Platform & Security

**Purpose**: Define the interface for security scanning and vulnerability assessment operations.

## Initiate Security Scan

**Request**:
```
POST /api/security/scan/initiate
Authorization: Bearer <token>
{
  "scan_type": "string (required) - one of: authentication, session, permissions, vulnerability",
  "target": "string (optional - target endpoint or 'platform-wide')",
  "depth": "integer (optional - scan depth level, default: 1)",
  "options": "object (optional - scan-specific configuration)"
}
```

**Response (Accepted)**:
```
202 Accepted
{
  "scan_id": "UUID",
  "status": "pending",
  "message": "Security scan initiated"
}
```

## Get Scan Status

**Request**:
```
GET /api/security/scan/{scan_id}/status
Authorization: Bearer <token>
```

**Response (Success)**:
```
200 OK
{
  "scan_id": "UUID",
  "status": "pending | running | completed | failed",
  "progress": "integer (0-100)",
  "findings_count": "integer",
  "started_at": "ISO 8601",
  "completed_at": "ISO 8601 (nullable)",
  "estimated_completion": "ISO 8601 (nullable)"
}
```

## Get Scan Results

**Request**:
```
GET /api/security/scan/{scan_id}/results
Authorization: Bearer <token>
```

**Response (Success - Completed)**:
```
200 OK
{
  "scan_id": "UUID",
  "status": "completed",
  "findings": [
    {
      "id": "UUID",
      "title": "string",
      "description": "string",
      "severity": "string - one of: low, medium, high, critical",
      "category": "string (e.g., authentication, configuration, dependency)",
      "affected_component": "string",
      "remediation": "string (optional)"
    }
  ],
  "total_findings": "integer",
  "completed_at": "ISO 8601"
}
```

## List Historical Scans

**Request**:
```
GET /api/security/scan/history?type=string&start=timestamp&end=timestamp&page=integer&limit=integer
Authorization: Bearer <token>
```

**Query Parameters**:
- `scan_type`: Filter by scan type
- `start`: Start timestamp (ISO 8601)
- `end`: End timestamp (ISO 8601)
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

**Response (Success)**:
```
200 OK
{
  "scans": [
    {
      "scan_id": "UUID",
      "scan_type": "string",
      "status": "pending | running | completed | failed",
      "findings_count": "integer",
      "started_at": "ISO 8601",
      "completed_at": "ISO 8601 (nullable)"
    }
  ],
  "total": "integer",
  "page": "integer",
  "total_pages": "integer"
}