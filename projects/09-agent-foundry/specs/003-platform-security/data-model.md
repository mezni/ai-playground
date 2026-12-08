# Data Model: Platform & Security

## Entity: User

**Description**: Represents individuals accessing the platform with associated identity and access profile.

**Fields**:
- `id`: Unique user identifier (UUID or similar)
- `email`: User's email address (unique, for authentication)
- `password_hash`: Hashed password using bcrypt (FR-006)
- `role_id`: Foreign key to Role entity (FR-002)
- `is_active`: Boolean indicating if the account is active
- `created_at`: Timestamp of account creation
- `last_login`: Timestamp of last successful login
- `failed_login_attempts`: Counter for brute-force protection
- `locked_until`: Timestamp until which the account is locked (if locked)

**Relationships**:
- **belongs to Role**: A user has one role defining their permissions
- **has many Security Events**: A user can have multiple security event records

---

## Entity: Role

**Description**: Defines permissions and access levels within the platform.

**Fields**:
- `id`: Unique role identifier (UUID or similar)
- `name`: Role name (e.g., "admin", "user", "guest") - unique
- `description`: Description of role purpose and scope
- `permissions`: Set of permissions assigned to this role
- `created_at`: Timestamp of role creation
- `updated_at`: Timestamp of last role modification

**Relationships**:
- **has many Users**: A role is assigned to multiple users
- **has many Permission entries**: Role contains multiple permission definitions

---

## Entity: Security Event

**Description**: Records of significant security-related occurrences for audit trail.

**Fields**:
- `id`: Unique event identifier (UUID or similar) **(mandatory)**
- `user_id`: Foreign key to User who generated the event (nullable for system events) **(mandatory)**
- `event_type`: Type of security event (e.g., "login_attempt", "login_success", "login_failure", "permission_denied", "account_locked", "scan_initiated", "scan_completed") **(mandatory)**
- `event_timestamp`: When the event occurred **(mandatory)**
- `severity`: Event severity level (e.g., "low", "medium", "high", "critical") **(mandatory)**
- `details`: Additional context about the event (JSON or text) **(optional)**
- `source_ip`: IP address where the event originated (optional)
- `user_agent`: User agent string (optional)

**Relationships**:
- **belongs to User**: Security event is associated with a specific user (or system)

---

## Entity: Permission

**Description**: Individual permission entry assigned to a Role.

**Fields**:
- `id`: Unique permission identifier (UUID or similar)
- `role_id`: Foreign key to Role this permission belongs to
- `name`: Permission name (e.g., "users.read", "users.write", "security.scan")
- `description`: What this permission allows
- `created_at`: Timestamp of permission creation

**Relationships**:
- **belongs to Role**: Permission is scoped to a specific role

---

## Summary of Validation Rules from Requirements

- **FR-001**: System MUST enforce strong authentication - User.password_hash must be present and bcrypt-hashed for all authenticated users
- **FR-002**: System MUST control user access based on defined roles and permissions - User.role_id must reference valid Role; Role.permissions gate all access checks
- **FR-003**: System MUST log security-relevant events - Security Event must be created for all security-relevant actions; event_type, timestamp, and severity are required fields
- **FR-004**: System MUST provide secure session management - Password hashing via bcrypt; session tokens (if used) must be separate from passwords
- **FR-005**: System MUST support security scanning and vulnerability assessment - Scan events tracked; results stored and linked to user who initiated scan

## State Transitions

- **User Account**: active → locked (when failed_login_attempts exceeds threshold) → inactive (administrative cleanup)
- **Role**: active → deprecated (when permissions are reassigned)
- **Security Event**: created → stored → retrievable for audit (within 90-day retention period)