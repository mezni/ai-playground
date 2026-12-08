# Quickstart Validation Guide: Platform & Security

**Purpose**: End-to-end validation scenarios to prove the platform security feature works.

## Prerequisites

- Python 3.11 installed
- PostgreSQL running with `platform_security` database created
- `bcrypt` Python package: `pip install bcrypt`
- Project dependencies installed: `pip install -r requirements.txt`

## Setup

1. **Database Setup**:
   ```bash
   # Create the audit log table
   psql -U postgres -c "CREATE DATABASE platform_security;"
   psql -U postgres -d platform_security -c "
     CREATE TABLE users (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       email VARCHAR(255) UNIQUE NOT NULL,
       password_hash VARCHAR(255) NOT NULL,
       role_id UUID REFERENCES roles(id),
       is_active BOOLEAN DEFAULT true,
       created_at TIMESTAMP DEFAULT NOW(),
       last_login TIMESTAMP,
       failed_login_attempts INTEGER DEFAULT 0,
       locked_until TIMESTAMP
     );

     CREATE TABLE roles (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       name VARCHAR(50) UNIQUE NOT NULL,
       description TEXT,
       permissions JSONB DEFAULT '[]',
       created_at TIMESTAMP DEFAULT NOW(),
       updated_at TIMESTAMP DEFAULT NOW()
     );

     CREATE TABLE security_events (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       user_id UUID REFERENCES users(id),
       event_type VARCHAR(100) NOT NULL,
       severity VARCHAR(50) NOT NULL,
       details JSONB,
       source_ip INET,
       user_agent TEXT,
       timestamp TIMESTAMP DEFAULT NOW()
     );
   "
   ```

2. **Initialize Default Roles**:
   ```bash
   psql -U postgres -d platform_security -c "
     INSERT INTO roles (name, description, permissions) VALUES
       ('admin', 'Administrator with full access', '{\"users.read, users.write, security.scan, role.manage\"}'),
       ('user', 'Standard user with limited access', '{\"users.read\"}'),
       ('guest', 'Guest with read-only access', '{\"}\"');
   "
   ```

## Validation Scenarios

### Scenario 1: User Authentication

**Description**: Test that users can authenticate with email/password and receive a token.

**Steps**:
1. Start the application server
2. Register a new user via the authentication API
3. Login with the registered credentials
4. Verify JWT token is returned and valid

**Expected Outcome**:
- User can register with email and password
- Password is hashed using bcrypt
- Login returns a valid JWT access token
- Token can be verified via `/api/auth/verify`

---

### Scenario 2: Role-Based Access Control

**Description**: Test that access is controlled based on assigned roles.

**Steps**:
1. Login as a user with a specific role
2. Attempt to access role-protected endpoints based on role permissions
3. Test that users with different roles have different access levels

**Expected Outcome**:
- User with "admin" role can access all endpoints
- User with "user" role can only access user-level endpoints
- User with "guest" role has read-only access
- Access attempts outside role permissions return 403 Forbidden

---

### Scenario 3: Security Event Logging

**Description**: Test that security-relevant events are logged.

**Steps**:
1. Perform actions that trigger security events (login, permission changes, etc.)
2. Query the security events table
3. Verify events are stored with required fields

**Expected Outcome**:
- Login events (success/failure) are logged
- Permission changes are logged
- Events contain: event_type, severity, timestamp, and user reference
- Events are retrievable within the 90-day retention period

---

### Scenario 4: Security Scan Execution

**Description**: Test that security scanning can be initiated and results retrieved.

**Steps**:
1. Initiate a security scan via the API
2. Check scan status periodically
3. Retrieve scan results when completed

**Expected Outcome**:
- Scan is initiated and returns a scan_id
- Status transitions from "pending" → "running" → "completed"
- Findings are recorded with severity and category
- Results include remediation suggestions

## Verification Commands

```bash
# Verify authentication works
curl -X POST http://localhost:8000/api/auth/login \
  -d '{"email": "test@example.com", "password": "password123"}'

# Verify role-based access
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/user/role

# Verify security events are logged
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/security/events

# Initiate a security scan
curl -X POST http://localhost:8000/api/security/scan/initiate \
  -H "Authorization: Bearer <token>" \
  -d '{"scan_type": "authentication"}'
```

## References

- Data Model: `data-model.md` for entity definitions
- Authentication Contract: `contracts/auth-contract.md` for API specifications
- Role/Permission Contract: `contracts/role-permission-contract.md` for RBAC API
- Security Event Contract: `contracts/security-event-contract.md` for event logging API
- Scanner Contract: `contracts/scanner-contract.md` for vulnerability scanning API