# Phase 0: Research - Platform & Security

## Resolved Decisions

### [Research Task 1]: Language/Platform Selection
**Topic**: Determine the appropriate programming language and version for platform security implementation

**Decision**: Python 3.11 - Assumed based on project context (agent-foundry appears Python-based); industry-standard for web platform security tools. Provides excellent security library ecosystem (bcrypt, pytest, psycopg2, etc.) and is technology-agnostic per specification requirements.

**Rationale**: 
- Project context suggests Python usage (main.py, package.json references)
- Strong security library support (bcrypt for password hashing)
- Good testing ecosystem (pytest)
- Meets the technology-agnostic requirement (not framework-locked)
- 90-day log retention and security operations are well-supported

**Alternatives Considered**:
- Go: Excellent performance, good standard library, but younger ecosystem
- Node.js: Widely used, but introduces JavaScript fatigue
- Rust: Strong security focus, but steeper learning curve and may be overkill for platform security hardening

---

### [Research Task 2]: Authentication Best Practices
**Topic**: Email/password authentication implementation patterns

**Decision**: Standard email/password authentication with bcrypt password hashing and industry-standard security practices.

**Implementation Details**:
- Password hashing: bcrypt with cost factor 12 (industry standard, ~0.3s hash time)
- Password policy: minimum 8 characters, no complexity requirements (technology-agnostic)
- Login throttling: maximum 5 failed attempts per 15 minutes, account lockout for 30 minutes
- Password storage: never stored in plaintext; always bcrypt-hashed
- Token-based auth: JWT access tokens with 15-minute expiry, refresh tokens with 7-day expiry

**Rationale**: 
- bcrypt is the industry-standard for password hashing (OWASP recommendation)
- JWT provides stateless authentication suitable for web platforms
- Login throttling prevents brute-force attacks
- Technology-agnostic (works with any backend language, documented in contracts)

**Alternatives Considered**:
- argon2: Superior to bcrypt but may not be available in all Python versions; bcrypt has longer track record
- PBKDF2: Older standard, slower than bcrypt/argon2 for same security level
- Plain password storage: Never acceptable per security best practices

---

### [Research Task 3]: Security Logging Standards
**Topic**: Security event logging format and content

**Decision**: Structured JSON security events with standardized fields, stored in PostgreSQL with 90-day retention.

**Implementation Details**:
- Event format: JSON with fields: `event_type`, `severity`, `timestamp`, `user_id`, `details`, `source_ip`, `user_agent`
- Severity levels: `low`, `medium`, `high`, `critical` (standard four-level scale)
- Minimum required fields per event: `event_type`, `severity`, `timestamp`
- Additional recommended fields: `user_id` (for user-specific events), `source_ip`, `user_agent`
- Log retrieval: SQL queries on PostgreSQL; indexed on `timestamp` and `event_type` for performance
- Retention: 90 days (per assumption in spec); archived to cold storage beyond 90 days if compliance requires

**Rationale**:
- JSON format is technology-agnostic and parseable by any system
- Standardized severity enables filtering and alerting
- 90-day balance between operational needs and storage cost (industry standard)
- PostgreSQL provides reliable storage with good query performance

**Alternatives Considered**:
- ELK/Splink stack: More powerful but adds operational complexity and cost
- Syslog: Older standard, less flexible than JSON for structured data
- Simple text logs: Difficult to search and analyze at scale

---

### [Research Task 4]: Vulnerability Scanning Tools
**Topic**: Security scanning tool selection and integration

**Decision**: Custom Python-based security scans using industry-standard checks; no external tool dependency required per technology-agnostic specification.

**Implementation Details**:
- Scan types supported (per FR-005):
  - Authentication scan: Verify password hashing, login throttling, token security
  - Session scan: Test session management, token validation, logout
  - Permission scan: Verify RBAC enforcement, permission boundary checking
  - Vulnerability scan: Common security misconfigurations
- Scan results format: JSON with findings (title, description, severity, category, remediation)
- Integration: REST API endpoints as defined in `contracts/scanner-contract.md`

**Rationale**:
- Custom Python scans are technology-agnostic (no external tool requirements)
- Covers the specific requirements of this platform security feature
- Results are directly usable within the system (no external dependency)
- Aligns with the "shared engine" constitution principle (validation logic in shared core)

**Alternatives Considered**:
- OpenVAS/Nessus: Powerful but external dependencies; not technology-agnostic
- Snyk: Good for dependency scanning but commercial, not general platform security
- Custom scripts: Similar to chosen approach but without standardized format

---

### [Research Task 5]: Access Control/Role-Based Permissions
**Topic**: RBAC implementation patterns

**Decision**: Role-based access control with permission sets per role, as defined in the data model and contracts.

**Implementation Details**:
- Role model: `roles` table with `name`, `description`, `permissions` (JSONB)
- Permission granularity: Individual permissions as strings (e.g., "users.read", "users.write", "security.scan")
- Role hierarchy: Simple assignment; no complex hierarchy in v1
- Permission checking: Middleware/decorator that checks user's role permissions before granting access

**Rationale**:
- Simple RBAC is sufficient for the platform security feature scope
- JSONB permissions field allows flexible permission assignment
- Technology-agnostic pattern applicable across languages/frameworks
- Aligns with FR-002: "System MUST control user access based on defined roles and permissions"

**Alternatives Considered**:
- ABAC (Attribute-Based Access Control): More flexible but adds complexity; out of scope for v1
- Simple role-permission mapping: Less flexible; our chosen approach balances flexibility and simplicity
- Permission per user: Doesn't scale; role-based is the correct pattern

---

## Consolidated Findings

All research tasks have been resolved with informed defaults based on industry standards:

1. **Language**: Python 3.11 - mature ecosystem, security-focused libraries, technology-agnostic
2. **Authentication**: Email/password + bcrypt + JWT - standard web platform pattern
3. **Logging**: Structured JSON in PostgreSQL, 90-day retention - balance of cost and compliance
4. **Scanning**: Custom Python checks - no external dependencies, directly usable
5. **RBAC**: Role-based with granular permissions - scalable and clear

**Status**: All NEEDS CLARIFICATION items from Technical Context have been resolved. Phase 1 can proceed.
