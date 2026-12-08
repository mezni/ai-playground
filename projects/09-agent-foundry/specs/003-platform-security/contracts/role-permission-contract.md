# Role & Permission Contract: Platform & Security

**Purpose**: Define the interface for role and permission management operations.

## Get User's Role

**Request**:
```
GET /api/user/role
Authorization: Bearer <token>
```

**Response (Success)**:
```
200 OK
{
  "role_id": "UUID",
  "role_name": "string",
  "permissions": ["string"]
}
```

## Assign Role to User

**Request**:
```
POST /api/user/role/assign
Authorization: Bearer <token>
{
  "target_role_id": "UUID"
}
```

**Response (Success)**:
```
200 OK
{
  "message": "Role assigned successfully",
  "user_id": "UUID",
  "new_role_id": "UUID"
}
```

## List All Roles

**Request**:
```
GET /api/roles
Authorization: Bearer <token>
```

**Response (Success)**:
```
200 OK
{
  "roles": [
    {
      "id": "UUID",
      "name": "string",
      "description": "string",
      "permissions": ["string"]
    }
  ]
}
```

## Create Role

**Request**:
```
POST /api/roles
Authorization: Bearer <token>
{
  "name": "string (unique)",
  "description": "string",
  "permissions": ["string"]
}
```

**Response (Success)**:
```
201 Created
{
  "id": "UUID",
  "name": "string",
  "description": "string",
  "permissions": ["string"]
}