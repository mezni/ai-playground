# Identity & Access Management — Domain Invariants

## 1. Purpose

This document defines the business invariants that must always hold within the Identity & Access Management bounded context.

Invariants protect the consistency and security of identity data.

They must be enforced by the domain model, application layer and database constraints where appropriate.

## 2. Invariant Classification

| Classification | Enforcement |
|---|---|
| Aggregate invariant | Enforced inside the aggregate root. |
| Application invariant | Enforced by application use cases and authorization policies. |
| Persistence invariant | Enforced by database constraints. |
| Security invariant | Enforced across domain, application and infrastructure layers. |

A rule may require more than one enforcement mechanism.

---

## 3. User Invariants

### INV-USER-001 — Unique Email Address

A normalized email address must identify at most one user.

**Enforcement:**
- EmailAddress value object validates and normalizes the address.
- User registration checks for existing accounts.
- Database enforces a unique constraint on the normalized email column.

### INV-USER-002 — Valid Email Address

A user must have a valid email address.

**Enforcement:**
- EmailAddress value object.
- Application input validation.

### INV-USER-003 — Secure Password Storage

A user password must never be stored in plaintext.

**Enforcement:**
- PasswordHash value object accepts only the expected hash representation.
- Infrastructure uses Argon2id.
- API responses and logs exclude passwords and hashes.

### INV-USER-004 — Minimum Role Assignment

An active user must have at least one valid role.

**Enforcement:**
- User aggregate validates role removal.
- Database and application logic prevent invalid assignments.

### INV-USER-005 — Deactivated User Cannot Authenticate

A deactivated user cannot establish a new authenticated session.

**Enforcement:**
- Authentication use case checks current account status.
- Session validation checks current account status.

### INV-USER-006 — Authorized Role Assignment

Only an authorized actor can assign or remove roles.

**Enforcement:**
- Application authorization policy.
- Backend permission checks.
- Audit logging.

### INV-USER-007 — No Self-Elevation

A user cannot grant themselves administrative privileges.

**Enforcement:**
- Application authorization policy.
- Explicit administrative use cases.
- Audit logging.

### INV-USER-008 — Last Administrator Protection

The system must not allow the last active administrator to lose administrative access.

This includes:

- Removing the Administrator role.
- Deactivating the account.
- Any operation that would leave no active administrator.

**Enforcement:**
- Application-level transactional policy.
- Database transaction and concurrency protection.
- Automated tests for concurrent administrative changes.

### INV-USER-009 — Verified Email Change

When email verification is required, a changed email address must not be treated as verified until the new address is confirmed.

**Enforcement:**
- User aggregate changes verification state.
- Verification tokens are validated by the application.
- Verification is associated with the current email address.

### INV-USER-010 — Account Identity Is Stable

A UserId cannot change after account creation.

**Enforcement:**
- Immutable UserId value object.
- Repository and database primary key constraints.

---

## 4. Role Invariants

### INV-ROLE-001 — Unique Role Name

Role names must be unique according to the configured normalization policy.

**Enforcement:**
- RoleName value object.
- Database unique constraint.

### INV-ROLE-002 — Valid Permissions

A role may contain only permissions defined in the permission catalog.

**Enforcement:**
- Role aggregate.
- Application validation against the permission catalog.

### INV-ROLE-003 — No Duplicate Permissions

A role cannot contain the same permission more than once.

**Enforcement:**
- Role aggregate.

### INV-ROLE-004 — Protected System Roles

System-defined roles cannot be modified or deleted by unauthorized administrators.

**Enforcement:**
- Role aggregate.
- Application authorization policy.

### INV-ROLE-005 — Referenced Roles Must Exist

A user cannot be assigned a role that does not exist.

**Enforcement:**
- Application use case retrieves the Role aggregate.
- Database foreign key for user-role assignments.

---

## 5. Session Invariants

### INV-SESSION-001 — Session Must Belong to a User

Every session must reference a valid user.

**Enforcement:**
- Session aggregate.
- Database foreign key.

### INV-SESSION-002 — Session Expiration

A session must have an expiration timestamp later than its creation timestamp.

**Enforcement:**
- Session aggregate.

### INV-SESSION-003 — Expired Session Is Invalid

A session cannot authorize a request after its expiration time.

**Enforcement:**
- Session validation use case.

### INV-SESSION-004 — Revoked Session Is Invalid

A revoked session cannot be used again.

**Enforcement:**
- Session aggregate.
- Session validation.

### INV-SESSION-005 — Session Token Confidentiality

Only the hash of the session token may be persisted.

**Enforcement:**
- Infrastructure token-generation service.
- Persistence model.
- Logging policy.

### INV-SESSION-006 — Deactivated User Sessions Are Invalid

Sessions belonging to a deactivated user must not authorize requests.

**Enforcement:**
- Session validation checks the user's current account status.
- Account deactivation revokes active sessions.

### INV-SESSION-007 — Secure Cookie

The browser session cookie must use:

- Secure.
- HttpOnly.
- Appropriate SameSite policy.

**Enforcement:**
- API and web security configuration.

### INV-SESSION-008 — Logout Revokes the Current Session

A successful logout must revoke the current session.

**Enforcement:**
- Logout application use case.
- Session aggregate.

---

## 6. Password Reset Invariants

### INV-RESET-001 — Single-Use Token

A password-reset token can be consumed only once.

**Enforcement:**
- PasswordReset aggregate.
- Database transaction.

### INV-RESET-002 — Token Expiration

A password-reset token expires 30 minutes after creation.

**Enforcement:**
- PasswordReset aggregate.
- Application validation.

### INV-RESET-003 — Token Hash Only

Only the reset token hash may be persisted.

**Enforcement:**
- Infrastructure token service.
- Persistence model.
- Logging policy.

### INV-RESET-004 — Token Must Reference a User

Every password-reset request must reference a valid user.

**Enforcement:**
- Application use case.
- Database foreign key.

### INV-RESET-005 — Password Update and Token Consumption Are Atomic

A successful password reset must update the user's password and consume the reset token in the same transaction.

**Enforcement:**
- Application unit of work.
- Database transaction.

### INV-RESET-006 — Session Revocation After Reset

A successful password reset must revoke all active sessions belonging to the user.

**Enforcement:**
- Password reset application use case.
- Same database transaction as password update and token consumption.

---

## 7. Authorization Invariants

### INV-AUTH-001 — Backend Authorization

All protected operations must be authorized by the backend.

Frontend restrictions are not sufficient.

### INV-AUTH-002 — Deny by Default

An operation must be denied when the actor does not have the required permission.

### INV-AUTH-003 — Authentication Before Authorization

Protected operations must first establish an authenticated identity.

### INV-AUTH-004 — Current Authorization State

Authorization must use current account and role state, not stale session claims alone.

### INV-AUTH-005 — Administrative Operations Are Explicit

Administrative operations must require specific permissions.

Examples:

- `identity.users.read`
- `identity.users.manage`
- `identity.roles.read`
- `identity.roles.manage`

### INV-AUTH-006 — No Sensitive Information Disclosure

Authentication and password recovery endpoints must not disclose whether an account exists.

---

## 8. Audit Invariants

### INV-AUDIT-001 — Security-Sensitive Operations Are Audited

The system must audit:

- Registration.
- Successful and failed login.
- Logout.
- Password changes.
- Password reset.
- Role assignment and removal.
- Account deactivation and reactivation.

### INV-AUDIT-002 — Audit Records Are Append-Only

Application users and ordinary administrative operations must not modify or delete historical audit records.

### INV-AUDIT-003 — No Secrets in Audit Logs

Audit records must not contain:

- Plaintext passwords.
- Password hashes.
- Raw session tokens.
- Session token hashes.
- Raw reset tokens.
- Reset token hashes.

### INV-AUDIT-004 — Audit Records Have Timestamps

Every audit record must have an occurrence timestamp in UTC.

### INV-AUDIT-005 — Audit Records Identify the Actor

Where available, an audit record must identify the actor responsible for the operation.

For unauthenticated operations, the actor may be unknown or represented as an anonymous actor.

---

## 9. Persistence Invariants

The following constraints should be enforced at the database level where applicable.

| Constraint | Database Enforcement |
|---|---|
| Unique normalized email | UNIQUE constraint |
| Unique role name | UNIQUE constraint |
| Valid user-role references | Foreign keys |
| Valid session-user reference | Foreign key |
| Valid reset-user reference | Foreign key |
| Required identifiers | PRIMARY KEY |
| Required timestamps | NOT NULL |
| Valid account status | CHECK constraint or controlled reference |
| Valid session expiration | CHECK constraint |
| Single-use reset token | Transactional consumption and used timestamp |

Application-level business invariants must not depend solely on database constraints.

---

## 10. Invariant Enforcement Matrix

| Invariant | Domain | Application | Infrastructure / DB |
|---|---|---|---|
| Unique email | EmailAddress validation | Registration use case | Unique constraint |
| Secure password | PasswordHash abstraction | Password use case | Argon2id adapter |
| At least one role | User aggregate | Role assignment use case | Transactional persistence |
| Last administrator | — | Administrative policy | Transaction/concurrency protection |
| Valid role assignment | User aggregate | Role lookup and authorization | Foreign key |
| Session expiration | Session aggregate | Session validation | Persistence |
| Session revocation | Session aggregate | Logout/deactivation/reset use cases | Persistence |
| Reset single-use | PasswordReset aggregate | Reset use case | Transaction |
| Reset expiration | PasswordReset aggregate | Reset use case | Persistence |
| Backend authorization | — | Authorization policies | Authentication/session infrastructure |
| Audit append-only | — | Audit use cases | Database permissions and retention controls |

---

## 11. Testing Strategy

Each invariant must have automated tests.

### Domain Unit Tests

Test:

- Invalid email addresses.
- Invalid account status transitions.
- Removing the last role.
- Invalid role assignment.
- Revoking an already revoked session.
- Expired session validation.
- Consuming an expired reset token.
- Reusing a consumed reset token.
- Duplicate permissions.
- Invalid role transitions.

### Application Tests

Test:

- Duplicate email registration.
- Unauthorized role assignment.
- Self-elevation attempts.
- Last administrator protection.
- Deactivation with active sessions.
- Password reset and session revocation.
- Generic password recovery responses.
- Authorization denial.

### Integration Tests

Test:

- Database uniqueness constraints.
- Foreign key constraints.
- Concurrent role changes.
- Concurrent administrator deactivation attempts.
- Atomic password reset.
- Audit record persistence.
- Session revocation persistence.

### Security Tests

Test:

- Brute-force resistance.
- Session fixation.
- CSRF protection.
- Privilege escalation.
- Token leakage.
- Authentication bypass.
- Information disclosure through login and recovery responses.

---

## 12. Definition of Done

- All identity invariants are documented.
- Each invariant has an enforcement location.
- Database constraints are identified.
- Security invariants are explicit.
- Unit tests cover domain invariants.
- Application tests cover authorization and workflows.
- Integration tests cover transactional guarantees.
- Security tests cover authentication and privilege boundaries.

