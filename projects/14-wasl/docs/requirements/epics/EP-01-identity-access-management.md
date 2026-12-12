# EP-01 — Identity & Access Management

## 1. Epic Overview

| Attribute | Value |
|---|---|
| Epic ID | EP-01 |
| Epic Name | Identity & Access Management |
| Priority | Must Have |
| Status | Planned |
| Bounded Context | Identity & Access Management |
| Primary Actors | User, Administrator |
| Dependencies | None |

### Objective

Provide secure identity and access management capabilities for Wasl.

The system must allow users to register, authenticate, manage their profiles and access authorized functionality according to their assigned roles.

Administrators must be able to manage user accounts and role assignments.

### Business Value

- Protect architecture projects and their associated artifacts.
- Ensure only authenticated users can access Wasl.
- Enforce role-based authorization.
- Provide account lifecycle management.
- Maintain an auditable record of security-sensitive operations.

---

## 2. Scope

### In Scope

- User registration.
- User authentication and logout.
- Session management.
- Password recovery and reset.
- User profile management.
- Password changes.
- Role-based access control (RBAC).
- User activation and deactivation.
- Role assignment and removal.
- Audit logging for security-sensitive actions.

### Out of Scope

- Enterprise Single Sign-On (SSO).
- OAuth2 and social login.
- Multi-factor authentication.
- External identity providers.
- Multi-tenant identity management.
- Advanced organizational hierarchy.

These capabilities may be considered in future releases.

---

## 3. Actors

| Actor | Description |
|---|---|
| Anonymous Visitor | A person who has not authenticated. |
| Registered User | An authenticated Wasl user. |
| Administrator | A user authorized to manage accounts and roles. |
| System | Wasl backend responsible for identity and access enforcement. |

---

## 4. Functional Requirements

### FR-001 — User Registration

The system must allow a visitor to create a Wasl account.

Requirements:

- Collect email, password and required profile information.
- Normalize email addresses before persistence.
- Enforce email uniqueness.
- Hash passwords using Argon2id.
- Assign the default `User` role.
- Create the account with an active or pending-verification status according to the configured email-verification policy.
- Never store plaintext passwords.
- Record the registration event.

### FR-002 — User Authentication

The system must allow registered users to authenticate.

Requirements:

- Authenticate using email and password.
- Verify the password against its stored hash.
- Reject inactive or deactivated accounts.
- Return a generic authentication error that does not reveal whether an email exists.
- Create a server-managed opaque session after successful authentication.
- Set the session cookie using Secure, HttpOnly and SameSite attributes.
- Apply login rate limiting.
- Record successful and failed authentication attempts.

### FR-003 — Session Management

The system must manage authenticated user sessions.

Requirements:

- Generate cryptographically secure, unpredictable session identifiers.
- Store only a hash of the session identifier in the database.
- Associate sessions with users.
- Support session expiration.
- Support session revocation.
- Invalidate the current session on logout.
- Revoke all active sessions when a password reset succeeds.
- Enforce CSRF protection for cookie-authenticated state-changing requests.

### FR-004 — Password Recovery

The system must allow users to recover access to their accounts.

Requirements:

- Allow a user to request a password reset.
- Return a generic response regardless of whether the email exists.
- Generate a cryptographically secure, single-use reset token.
- Store only the token hash.
- Set a 30-minute token expiration.
- Allow the user to establish a new password.
- Invalidate the reset token after use.
- Revoke all active sessions after a successful password reset.
- Record the password-reset event.

### FR-005 — User Profile Management

Users must be able to view and update their profiles.

Requirements:

- View their own profile.
- Update permitted profile fields.
- Change their email address through a verification process.
- Change their password after providing the current password.
- Prevent users from modifying administrative fields or their own role assignments.

### FR-006 — Role-Based Access Control

The system must enforce access according to assigned roles and permissions.

Initial roles:

| Role | Description |
|---|---|
| Administrator | Manages users, roles and administrative capabilities. |
| Solution Architect | Designs and manages solution architectures. |
| Enterprise Architect | Performs enterprise-level architecture activities. |
| Business Analyst | Manages business requirements and context. |
| Security Architect | Performs security and compliance assessments. |
| Cloud Architect | Works on infrastructure and cloud architecture. |
| Product Owner | Defines and manages product requirements. |
| User | Has standard Wasl access. |

Requirements:

- Associate users with one or more roles.
- Define permissions for protected operations.
- Enforce authorization in the backend.
- Deny access by default when permission is missing.
- Prevent unauthorized role assignment or removal.
- Record administrative role changes.
- Do not rely on frontend visibility controls as an authorization mechanism.

### FR-007 — Account Lifecycle Management

Administrators must be able to manage user account status.

Requirements:

- View users.
- Deactivate an account.
- Reactivate a deactivated account.
- Prevent deactivated users from authenticating.
- Revoke active sessions when an account is deactivated.
- Preserve historical project and audit information.
- Prevent deactivation of the last active administrator.

### FR-008 — Audit Logging

The system must record security-sensitive activities.

Events include:

- User registration.
- Successful and failed login.
- Logout.
- Password reset.
- Password change.
- Account deactivation and reactivation.
- Role assignment and removal.

Audit records should include:

- Actor identifier, when available.
- Action.
- Target identifier, when applicable.
- Timestamp.
- Outcome.
- Relevant request metadata, subject to privacy and retention policies.

Audit records must not contain passwords, session tokens or password-reset tokens.

---

## 5. User Stories

| ID | User Story | Priority |
|---|---|---|
| US-001 | As a visitor, I want to register so that I can access Wasl. | Must |
| US-002 | As a registered user, I want to authenticate and log out securely. | Must |
| US-003 | As a user, I want my session to be managed securely. | Must |
| US-004 | As a user, I want to recover my password when I cannot access my account. | Must |
| US-005 | As a user, I want to view and update my profile. | Must |
| US-006 | As an administrator, I want to manage users and roles so that access is controlled. | Must |

---

## 6. Domain Model

### Aggregate Candidates

| Aggregate | Responsibility |
|---|---|
| User | User identity, credentials and account status. |
| Role | Role definition and associated permissions. |
| Session | Authenticated session lifecycle. |
| PasswordReset | Password recovery token lifecycle. |

### Entities

- User
- Role
- Session
- PasswordReset

### Value Objects

- UserId
- EmailAddress
- PasswordHash
- SessionId
- RoleId
- Permission
- AccountStatus
- ResetTokenHash

### Domain Events

- UserRegistered
- UserAuthenticated
- UserDeactivated
- UserReactivated
- UserRoleAssigned
- UserRoleRemoved
- PasswordChanged
- PasswordResetRequested
- PasswordResetCompleted
- SessionRevoked

### Key Invariants

1. A normalized email address must be unique.
2. A user must have at least one valid role.
3. A deactivated user cannot authenticate.
4. A session must belong to an existing user.
5. A revoked or expired session cannot authorize a request.
6. A password-reset token can only be used once.
7. A password-reset token must not be used after expiration.
8. Users cannot assign administrative roles to themselves.
9. The last active administrator cannot be deactivated or stripped of administrative access.
10. Authorization must be enforced by the backend.

---

## 7. API Requirements

Base path: `/api/v1`

| Method | Endpoint | Description | Authorization |
|---|---|---|---|
| POST | `/auth/register` | Register an account | Public |
| POST | `/auth/login` | Authenticate | Public |
| POST | `/auth/logout` | End current session | Authenticated |
| GET | `/auth/me` | Retrieve authenticated identity | Authenticated |
| POST | `/auth/password/forgot` | Request password reset | Public |
| POST | `/auth/password/reset` | Reset password | Public, valid token |
| GET | `/users/me` | Get own profile | Authenticated |
| PATCH | `/users/me` | Update own profile | Authenticated |
| POST | `/users/me/password` | Change password | Authenticated |
| GET | `/admin/users` | List users | Administrator |
| GET | `/admin/roles` | List roles | Administrator |
| POST | `/admin/roles` | Create a role | Administrator |
| POST | `/admin/users/{user_id}/roles` | Assign a role | Administrator |
| DELETE | `/admin/users/{user_id}/roles/{role_id}` | Remove a role | Administrator |
| PATCH | `/admin/users/{user_id}/deactivate` | Deactivate account | Administrator |
| PATCH | `/admin/users/{user_id}/reactivate` | Reactivate account | Administrator |

All administrative endpoints must enforce permissions in the backend.

---

## 8. Persistence Requirements

Use the PostgreSQL `identity` schema.

Initial tables:

| Table | Purpose |
|---|---|
| `identity.users` | User accounts and profile information. |
| `identity.roles` | Available roles. |
| `identity.permissions` | Available permissions. |
| `identity.user_roles` | User-to-role assignments. |
| `identity.role_permissions` | Role-to-permission assignments. |
| `identity.sessions` | Server-managed sessions. |
| `identity.password_resets` | Password-reset token hashes and expiration. |
| `identity.audit_logs` | Security and administrative audit events. |

Persistence requirements:

- Use UUID identifiers.
- Enforce email uniqueness at the database level.
- Use foreign keys for relationships.
- Use database transactions for operations that modify multiple related records.
- Store password hashes and token hashes only.
- Store timestamps in UTC.
- Apply appropriate indexes to authentication and lookup fields.
- Preserve audit history.

---

## 9. Security Requirements

- Use Argon2id for password hashing.
- Use HTTPS in deployed environments.
- Use Secure, HttpOnly and SameSite cookies.
- Implement CSRF protection.
- Apply authentication rate limits.
- Apply password length and complexity policies.
- Do not expose sensitive authentication details in API responses.
- Validate all input on the backend.
- Enforce RBAC at application boundaries.
- Revoke sessions when accounts are deactivated or passwords are reset.
- Never log credentials or authentication tokens.
- Protect administrative operations with explicit permissions.

---

## 10. Acceptance Criteria

### Registration

- A visitor can register with valid information.
- Duplicate normalized email addresses are rejected.
- Passwords are stored as Argon2id hashes.
- A default role is assigned.
- Invalid registration requests return validation errors.

### Authentication

- Valid credentials create a session.
- Invalid credentials are rejected with a generic error.
- Deactivated accounts cannot authenticate.
- Session cookies use the required security attributes.
- Login attempts are rate-limited.

### Session Management

- Authenticated requests resolve the correct user.
- Expired and revoked sessions are rejected.
- Logout revokes the current session.
- Password reset revokes existing sessions.

### Password Recovery

- A reset request does not disclose whether an account exists.
- Reset tokens expire after 30 minutes.
- Only the token hash is persisted.
- A token cannot be reused.
- A successful reset changes the password and revokes sessions.

### RBAC

- Users can access only operations permitted by their roles.
- Unauthorized administrative requests are rejected.
- Role changes are audited.
- The last active administrator cannot lose administrative access.

### Account Management

- Administrators can deactivate and reactivate accounts.
- Deactivated users cannot authenticate.
- Existing project data remains intact.

---

## 11. Testing Requirements

### Unit Tests

- Email normalization.
- Password policy validation.
- User registration rules.
- Account status transitions.
- Role assignment rules.
- Session expiration and revocation.
- Password-reset token expiration and single-use behavior.
- Last-administrator invariant.

### Integration Tests

- Registration and persistence.
- Login and session creation.
- Logout and session revocation.
- Password reset workflow.
- User-role persistence.
- Administrative account operations.
- Audit event persistence.

### Security Tests

- Authentication bypass attempts.
- Session fixation.
- CSRF protection.
- Brute-force resistance.
- Privilege escalation.
- Insecure direct object references.
- Sensitive information leakage.

---

## 12. Definition of Done

- All functional requirements are implemented.
- Domain invariants are enforced.
- API endpoints are documented.
- Database migrations are available.
- Unit and integration tests pass.
- Security tests pass.
- Authorization is enforced on the backend.
- Audit events are persisted.
- Error responses follow the Wasl API conventions.
- Documentation is updated.

## 13. Dependencies and Implementation Notes

This epic establishes the identity foundation for the remaining Wasl capabilities.

Recommended implementation sequence:

1. Identity domain model.
2. Identity aggregates and invariants.
3. Identity application use cases.
4. PostgreSQL persistence and migrations.
5. Authentication and session infrastructure.
6. API endpoints.
7. RBAC enforcement.
8. Audit logging.
9. Automated tests.

