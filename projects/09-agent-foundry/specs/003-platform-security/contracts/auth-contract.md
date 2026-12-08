# Authentication Contract: Platform & Security

**Purpose**: Define the interface for user authentication operations.

## Login

**Request**:
```
POST /api/auth/login
{
  "email": "string (valid email format)",
  "password": "string (plaintext password)"
}
```

**Response (Success)**:
```
200 OK
{
  "access_token": "string (JWT)",
  "token_type": "Bearer",
  "expires_in": "integer (seconds)",
  "user": {
    "id": "UUID",
    "email": "string",
    "role": "string",
    "is_active": "boolean"
  }
}
```

**Response (Failure - Invalid Credentials)**:
```
401 Unauthorized
{
  "error": "invalid_credentials",
  "message": "Invalid email or password"
}
```

**Response (Failure - Account Locked)**:
```
403 Forbidden
{
  "error": "account_locked",
  "message": "Account is temporarily locked. Try again later."
}
```

## Logout

**Request**:
```
POST /api/auth/logout
{
  "token": "string (JWT access token)"
}
```

**Response (Success)**:
```
200 OK
{
  "message": "Successfully logged out"
}
```

## Verify Token

**Request**:
```
GET /api/auth/verify
Authorization: Bearer <token>
```

**Response (Success)**:
```
200 OK
{
  "valid": true,
  "user": {
    "id": "UUID",
    "email": "string",
    "role": "string"
  }
}
```

**Response (Failure)**:
```
401 Unauthorized
{
  "valid": false,
  "error": "token_expired" | "token_invalid"
}