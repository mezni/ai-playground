# Identity & Access Management — Aggregates

## 1. Purpose

This document defines the aggregate boundaries for the Identity & Access Management bounded context.

Aggregates are consistency boundaries. Each aggregate root protects its own invariants and controls changes to its internal state.

## 2. Aggregate Overview

| Aggregate | Aggregate Root | Primary Responsibility |
|---|---|---|
| User | User | Account identity and lifecycle. |
| Role | Role | Role definition and permissions. |
| Session | Session | Authentication session lifecycle. |
| PasswordReset | PasswordReset | Password recovery lifecycle. |

## 3. User Aggregate

### 3.1 Aggregate Structure

```mermaid
classDiagram
    class User {
        <<Aggregate Root>>
        UserId id
        EmailAddress email
        PasswordHash passwordHash
        FullName fullName
        AccountStatus status
        EmailVerificationStatus emailStatus
        RoleId[] roleIds
        datetime createdAt
        datetime updatedAt
    }

    class UserProfile {
        FullName fullName
    }

    User *-- UserProfile
```

A role assignment is represented inside the User aggregate by a RoleId reference. The Role aggregate itself is not embedded.

### 3.2 Responsibilities

- Maintain account identity.
- Maintain credential hash.
- Maintain profile information.
- Control account status.
- Maintain role assignments.
- Enforce user-level invariants.

### 3.3 Commands

| Command | Description |
|---|---|
| RegisterUser | Create a new user account. |
| ChangeUserEmail | Request an email address change. |
| VerifyUserEmail | Confirm an email address. |
| ChangeUserPassword | Update the credential hash. |
| AssignUserRole | Assign an existing role reference. |
| RemoveUserRole | Remove an assigned role. |
| DeactivateUser | Deactivate an account. |
| ReactivateUser | Reactivate an account. |

### 3.4 Invariants

1. UserId cannot change after creation.
2. EmailAddress must be valid and normalized.
3. PasswordHash must never contain a plaintext password.
4. A user must have at least one role.
5. A deactivated user cannot authenticate.
6. Role assignment must be performed by an authorized actor.
7. A user cannot assign administrative privileges to themselves.
8. Email changes must follow the verification policy.

### 3.5 Concurrency

Use optimistic concurrency for user updates.

A version column can detect concurrent modifications.

Role changes and account lifecycle changes must be transactional.

## 4. Role Aggregate

### 4.1 Aggregate Structure

```mermaid
classDiagram
    class Role {
        <<Aggregate Root>>
        RoleId id
        RoleName name
        string description
        Permission[] permissions
        boolean isSystemRole
        addPermission()
        removePermission()
        rename()
    }
```

### 4.2 Responsibilities

- Define a role.
- Maintain its name and description.
- Maintain its permissions.
- Protect system-defined roles.
- Enforce role-level invariants.

### 4.3 Commands

| Command | Description |
|---|---|
| CreateRole | Create a new role. |
| RenameRole | Change the role name. |
| UpdateRoleDescription | Update its description. |
| AddPermissionToRole | Add a permission. |
| RemovePermissionFromRole | Remove a permission. |

### 4.4 Invariants

1. RoleId cannot change.
2. RoleName must be unique.
3. A system role cannot be modified without appropriate administrative authorization.
4. Permission references must be valid.
5. A role cannot contain duplicate permissions.
6. Role deletion must account for existing user assignments.

## 5. Session Aggregate

### 5.1 Aggregate Structure

```mermaid
classDiagram
    class Session {
        <<Aggregate Root>>
        SessionId id
        UserId userId
        SessionTokenHash tokenHash
        datetime createdAt
        datetime expiresAt
        datetime revokedAt
        datetime lastActivityAt
        revoke()
        expire()
        isValid()
    }
```

### 5.2 Responsibilities

- Represent an authenticated session.
- Validate session lifecycle.
- Revoke access.
- Record session expiration.

### 5.3 Commands

| Command | Description |
|---|---|
| CreateSession | Create a session for an authenticated user. |
| RevokeSession | Revoke a session. |
| ExpireSession | Mark a session as expired when expiration is reached. |

### 5.4 Invariants

1. SessionId must be unique.
2. A session must reference a valid UserId.
3. ExpiresAt must be later than CreatedAt.
4. A revoked session cannot become active again.
5. An expired session cannot authorize requests.
6. Only a hash of the session token is persisted.
7. A session cannot authorize a deactivated user.

Session validation must also verify the current account status. Do not rely exclusively on a status value captured when the session was created.

## 6. PasswordReset Aggregate

### 6.1 Aggregate Structure

```mermaid
classDiagram
    class PasswordReset {
        <<Aggregate Root>>
        UUID id
        UserId userId
        ResetTokenHash tokenHash
        datetime createdAt
        datetime expiresAt
        datetime usedAt
        consume()
        isValid()
    }
```

### 6.2 Responsibilities

- Represent a password recovery request.
- Validate token lifecycle.
- Ensure single-use behavior.
- Track expiration and consumption.

### 6.3 Commands

| Command | Description |
|---|---|
| RequestPasswordReset | Create a password-reset request. |
| ValidatePasswordResetToken | Validate a supplied token. |
| CompletePasswordReset | Consume a valid token as part of a password change. |

### 6.4 Invariants

1. Reset token hashes must be unique.
2. Reset tokens expire after 30 minutes.
3. A consumed token cannot be reused.
4. An expired token cannot be consumed.
5. A reset token must reference a user.
6. The token must never be stored in plaintext.

## 7. Cross-Aggregate Consistency

Aggregates must not be modified through direct object references.

### Example: Assign a Role

1. Application handler retrieves the User aggregate.
2. Application handler retrieves the Role aggregate.
3. Application handler verifies that the actor has permission to assign the role.
4. User aggregate validates the assignment.
5. User aggregate records the role reference.
6. The application persists the User aggregate.
7. The application publishes UserRoleAssigned after successful commit.

The existence of the role is checked by the application using RoleRepository. The User aggregate receives a valid RoleId and protects its own invariants.

### Example: Password Reset

1. User requests a reset.
2. Application creates a reset token.
3. PasswordReset aggregate records the token hash and expiration.
4. Application sends the raw token through the email delivery infrastructure.
5. User submits the token and new password.
6. Application retrieves the reset request by token hash.
7. Application validates the reset request.
8. User aggregate changes its password hash.
9. PasswordReset aggregate is consumed.
10. Existing user sessions are revoked.
11. Changes commit in one transaction.
12. PasswordResetCompleted is published after commit.

If any transactional operation fails, neither the password change nor token consumption should be committed.

## 8. Transaction Boundaries

| Use Case | Aggregates Involved | Transaction Requirement |
|---|---|---|
| Register user | User | Single transaction. |
| Change profile | User | Single transaction. |
| Assign role | User, Role read | Persist User; verify Role exists. |
| Create session | Session | Persist session after successful authentication. |
| Logout | Session | Revoke current session. |
| Deactivate user | User, sessions | Account status and session revocation must be atomic. |
| Password reset | User, PasswordReset, sessions | Password update, token consumption and session revocation must be atomic. |

For operations involving multiple aggregates, use an application-level unit of work. Avoid distributed transactions.

## 9. Persistence Guidance

- Use one table or table group per aggregate as appropriate.
- Keep aggregate updates within their repository.
- Use optimistic concurrency for mutable aggregates.
- Use database uniqueness constraints for email and role names.
- Use transactions for multi-aggregate consistency requirements.
- Avoid exposing persistence entities outside Infrastructure.

## 10. Definition of Done

- Four aggregate roots are documented.
- Responsibilities and commands are defined.
- Invariants are identified.
- Cross-aggregate operations are documented.
- Transaction boundaries are explicit.
- Persistence guidance is established.

