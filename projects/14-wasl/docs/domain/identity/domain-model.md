# Identity & Access Management — Domain Model

## 1. Purpose

This document defines the domain model for Wasl's Identity & Access Management bounded context.

The context is responsible for user identity, authentication-related account state, role assignments, sessions and password recovery.

It provides the domain foundation for EP-01.

## 2. Domain Responsibilities

The Identity context owns:

- User accounts.
- User profile identity information.
- Credential lifecycle.
- Account status.
- Role definitions.
- User-role assignments.
- Authentication sessions.
- Password recovery.
- Identity-related audit events.

It does not own project-specific access policies, project data or architecture permissions.

## 3. Domain Model Overview

### Aggregate roots

| Aggregate | Responsibility |
|---|---|
| User | Account identity, credentials, profile and account status. |
| Role | Role definition and permission associations. |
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
- FullName
- AccountStatus
- RoleId
- RoleName
- Permission
- SessionId
- SessionTokenHash
- ResetTokenHash
- Expiration
- AuditMetadata

## 4. Aggregate Relationships

```mermaid
classDiagram
    class User {
        +UserId id
        +EmailAddress email
        +PasswordHash passwordHash
        +FullName fullName
        +AccountStatus status
        +RoleId[] roleIds
        +register()
        +changePassword()
        +changeEmail()
        +assignRole()
        +removeRole()
        +deactivate()
        +reactivate()
    }

    class Role {
        +RoleId id
        +RoleName name
        +Permission[] permissions
        +addPermission()
        +removePermission()
    }

    class Session {
        +SessionId id
        +UserId userId
        +SessionTokenHash tokenHash
        +datetime createdAt
        +datetime expiresAt
        +datetime revokedAt
        +revoke()
        +isValid()
    }

    class PasswordReset {
        +UUID id
        +UserId userId
        +ResetTokenHash tokenHash
        +datetime expiresAt
        +datetime usedAt
        +consume()
        +isValid()
    }

    User --> Role : references RoleId
    Session --> User : references UserId
    PasswordReset --> User : references UserId
```

Relationships are expressed through identifiers. Aggregates are not directly nested inside one another.

## 5. User Aggregate

### Responsibility

The User aggregate represents a Wasl account.

It protects account-related business invariants and controls changes to identity, credentials, roles and account status.

### Attributes

- UserId
- EmailAddress
- PasswordHash
- FullName
- AccountStatus
- RoleId collection
- EmailVerificationStatus
- CreatedAt
- UpdatedAt

### Behaviors

- Register.
- ChangeEmail.
- VerifyEmail.
- ChangePassword.
- AssignRole.
- RemoveRole.
- Deactivate.
- Reactivate.

### Important Rules

- Email addresses must be normalized.
- Email addresses must be unique.
- Passwords must be stored as secure hashes.
- A user must have at least one valid role.
- A deactivated user cannot authenticate.
- Users cannot assign administrative roles to themselves.
- Role references must resolve to valid roles.
- Email changes must follow the verification policy.

## 6. Role Aggregate

### Responsibility

The Role aggregate defines a named collection of permissions.

### Attributes

- RoleId
- RoleName
- Description
- Permissions
- IsSystemRole
- CreatedAt
- UpdatedAt

### Behaviors

- CreateRole.
- RenameRole.
- UpdateDescription.
- AddPermission.
- RemovePermission.

### Important Rules

- Role names must be unique.
- System roles must be protected from unauthorized modification.
- Permissions must be valid catalog entries.
- Removing a role must not silently leave users with invalid role assignments.
- Administrative role changes must be authorized and audited.

## 7. Session Aggregate

### Responsibility

The Session aggregate represents an authenticated session.

### Attributes

- SessionId
- UserId
- SessionTokenHash
- CreatedAt
- ExpiresAt
- RevokedAt
- LastActivityAt
- AuthenticationMetadata

### Behaviors

- CreateSession.
- ValidateSession.
- RefreshSession, if refresh is supported by the session policy.
- RevokeSession.
- ExpireSession.

### Important Rules

- Session identifiers must be unpredictable.
- Only token hashes are persisted.
- A session must belong to an existing user.
- Expired sessions cannot authorize requests.
- Revoked sessions cannot be reused.
- Sessions belonging to deactivated users cannot authorize requests.

## 8. PasswordReset Aggregate

### Responsibility

The PasswordReset aggregate controls a password recovery request.

### Attributes

- PasswordResetId
- UserId
- ResetTokenHash
- CreatedAt
- ExpiresAt
- UsedAt

### Behaviors

- CreateResetRequest.
- ValidateToken.
- ConsumeToken.
- ExpireToken.

### Important Rules

- Reset tokens must be cryptographically secure.
- Only token hashes are persisted.
- Tokens expire after 30 minutes.
- A token can be consumed only once.
- A consumed or expired token cannot be reused.
- Successful password reset revokes the user's active sessions.

## 9. Repository Interfaces

Repository interfaces belong to the domain layer.

| Repository | Responsibility |
|---|---|
| UserRepository | Retrieve and persist User aggregates. |
| RoleRepository | Retrieve and persist Role aggregates. |
| SessionRepository | Retrieve and persist Session aggregates. |
| PasswordResetRepository | Retrieve and persist PasswordReset aggregates. |

Example interface responsibilities:

```python
class UserRepository:
    def get_by_id(self, user_id): ...
    def get_by_email(self, email): ...
    def exists_by_email(self, email): ...
    def save(self, user): ...


class RoleRepository:
    def get_by_id(self, role_id): ...
    def get_by_name(self, name): ...
    def save(self, role): ...


class SessionRepository:
    def get_by_id(self, session_id): ...
    def get_by_token_hash(self, token_hash): ...
    def revoke_all_for_user(self, user_id): ...
    def save(self, session): ...


class PasswordResetRepository:
    def get_by_token_hash(self, token_hash): ...
    def save(self, reset): ...
```

These are illustrative contracts, not complete implementation code. The exact method signatures should be aligned with the application's chosen repository and unit-of-work conventions.

## 10. Domain Services

Use domain services only for business operations that do not naturally belong to one aggregate.

Potential domain services:

- RoleAssignmentPolicy: evaluates role assignment constraints.
- AccountLifecyclePolicy: evaluates account lifecycle restrictions.

Password hashing, token generation, email delivery and session cookie handling are infrastructure or application concerns, not domain services.

## 11. Domain Events

The context publishes events such as:

- UserRegistered.
- UserEmailChanged.
- UserEmailVerified.
- UserPasswordChanged.
- UserRoleAssigned.
- UserRoleRemoved.
- UserDeactivated.
- UserReactivated.
- SessionCreated.
- SessionRevoked.
- PasswordResetRequested.
- PasswordResetCompleted.

See `domain-events.md` for event contracts and publishing rules.

## 12. Domain Boundary

The Identity context exposes application-level operations to other contexts.

Other contexts may consume stable identity references such as:

- UserId.
- RoleId.
- Permission identifiers.

They must not depend on internal User or Role aggregate implementations.

## 13. Definition of Done

- Aggregate roots are identified.
- Aggregate responsibilities are documented.
- Entity and value-object candidates are identified.
- Aggregate relationships use identifiers.
- Repository responsibilities are defined.
- Domain service candidates are identified.
- Domain events are listed.
- Domain invariants are documented separately.

