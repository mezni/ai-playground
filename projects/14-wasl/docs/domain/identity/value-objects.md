# Identity & Access Management — Value Objects

## 1. Purpose

This document defines the value objects used by the Identity & Access Management bounded context.

Value objects represent domain concepts through their values rather than their identity.

They should be immutable after creation and validate their own business constraints.

## 2. Value Object Inventory

| Value Object | Responsibility |
|---|---|
| UserId | Identifies a user. |
| EmailAddress | Represents a normalized email address. |
| PasswordHash | Represents a securely hashed password. |
| FullName | Represents a user's display name. |
| AccountStatus | Represents the account lifecycle state. |
| EmailVerificationStatus | Represents email verification state. |
| RoleId | Identifies a role. |
| RoleName | Represents a normalized role name. |
| Permission | Represents an authorization capability. |
| SessionId | Identifies a session. |
| SessionTokenHash | Represents a hashed session token. |
| ResetTokenHash | Represents a hashed password-reset token. |
| AuditMetadata | Represents non-secret audit information. |

## 3. UserId

### Purpose

Uniquely identifies a Wasl user.

### Representation

UUID.

### Validation

- Must be a valid UUID.
- Cannot be empty.
- Immutable after creation.

### Example

```python
from dataclasses import dataclass
from uuid import UUID


@dataclass(frozen=True)
class UserId:
    value: UUID
```

## 4. EmailAddress

### Purpose

Represents a user's email address.

### Rules

- Must contain a valid email address according to the application's accepted validation policy.
- Must be normalized before persistence.
- Must be unique within the Identity context.
- Must not contain leading or trailing whitespace.

Email normalization must be consistent. Do not assume that every email provider treats the local part as case-insensitive.

The application should define and consistently apply its normalization policy.

### Example

```python
@dataclass(frozen=True)
class EmailAddress:
    value: str

    @classmethod
    def create(cls, raw: str) -> "EmailAddress":
        normalized = raw.strip().lower()

        if not normalized:
            raise ValueError("Email address is required")

        if "@" not in normalized:
            raise ValueError("Invalid email address")

        return cls(value=normalized)
```

This is illustrative validation. Production validation should use a proper email parser and enforce the database uniqueness constraint.

## 5. PasswordHash

### Purpose

Represents a securely hashed user password.

### Rules

- Must contain an Argon2id password hash.
- Must never contain a plaintext password.
- Must not be exposed through API responses.
- Must not be written to application logs.

Password hashing and verification should be implemented through an infrastructure adapter.

The domain should receive a PasswordHash value object rather than depend directly on a hashing library.

## 6. FullName

### Purpose

Represents the user's display name.

### Rules

- Must not be empty.
- Must be trimmed.
- Must respect the configured maximum length.
- Must support international characters.

Suggested initial maximum length: 200 characters.

## 7. AccountStatus

### Purpose

Represents the lifecycle state of a user account.

### Initial Values

| Value | Meaning |
|---|---|
| PendingVerification | Account is awaiting email verification, if enabled. |
| Active | Account can authenticate. |
| Deactivated | Account is disabled. |

### Rules

- Only valid lifecycle transitions are allowed.
- Deactivated accounts cannot authenticate.
- Reactivation must be an authorized operation.
- PendingVerification accounts cannot authenticate if verification is mandatory.

The exact verification policy must be consistently applied by registration and authentication use cases.

## 8. EmailVerificationStatus

### Values

- Unverified.
- Verified.

### Rules

- Email changes must invalidate the previous verification state.
- Verification must be tied to the current email address.
- Verification tokens must be single-use and time-limited.

## 9. RoleId

Identifies a role using UUID.

Rules:

- Must be a valid UUID.
- Immutable after creation.

## 10. RoleName

Represents the normalized name of a role.

Initial role names:

- Administrator.
- Solution Architect.
- Enterprise Architect.
- Business Analyst.
- Security Architect.
- Cloud Architect.
- Product Owner.
- User.

Rules:

- Must not be empty.
- Must be normalized consistently.
- Must be unique.
- Must respect the role naming policy.

## 11. Permission

Represents a specific capability that can be granted through a role.

Use stable permission identifiers rather than display names.

Examples:

```text
identity.users.read
identity.users.manage
identity.roles.read
identity.roles.manage
projects.create
projects.read
projects.update
projects.archive
```

Rules:

- Permission identifiers must be unique.
- Permission names must follow a consistent naming convention.
- Permission identifiers must be stable across API and domain implementations.
- Unknown permissions must be rejected.

Project-specific permission evaluation belongs to the relevant application authorization policy.

## 12. SessionId

Uniquely identifies a server-managed session.

Representation: UUID or another cryptographically generated identifier, according to the implementation design.

It is an internal identifier and is distinct from the raw session token presented by the browser.

## 13. SessionTokenHash

Represents the hash of a session token.

Rules:

- The raw token must be generated using a cryptographically secure random generator.
- Only a secure hash of the token is stored.
- The raw token is delivered through the session cookie.
- The hash must not be logged.
- Token comparison must use an appropriate constant-time comparison strategy where applicable.

## 14. ResetTokenHash

Represents the hash of a password-reset token.

Rules:

- The raw token must be cryptographically random.
- Only the token hash is stored.
- The raw token is delivered through a secure reset link.
- Tokens expire after 30 minutes.
- Tokens are single-use.
- Token values must never be logged.

## 15. AuditMetadata

Represents contextual information associated with a security-sensitive operation.

Possible fields:

- ActorUserId.
- TargetUserId.
- OccurredAt.
- Action.
- Outcome.
- RequestCorrelationId.
- IP address, subject to privacy and retention policy.
- User-agent information, subject to privacy and retention policy.

AuditMetadata must not contain passwords, session tokens or reset tokens.

## 16. Immutability and Validation

Value objects should:

- Validate at creation.
- Be immutable.
- Implement equality by value.
- Avoid infrastructure dependencies.
- Avoid database access.
- Avoid side effects.

## 17. Definition of Done

- Value objects are identified.
- Responsibilities are documented.
- Validation rules are defined.
- Security-sensitive value objects are identified.
- Immutability requirements are documented.
- Implementation examples are provided where useful.

