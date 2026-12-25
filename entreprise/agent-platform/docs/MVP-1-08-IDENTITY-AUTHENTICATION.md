# MVP1-08 — Identity & Authentication

## Objective

Introduce a first-party local authentication baseline without an external identity server:
- Argon2id password hashing through `pwdlib`;
- opaque random browser session tokens stored only as SHA-256 hashes;
- revocable, expiring server-side sessions;
- HttpOnly session cookie and separate CSRF token cookie;
- login, current-user, and logout endpoints;
- local-only user provisioning command;
- Alembic migration for password hashes and sessions.

Authentication (who the caller is) remains separate from authorization (what the caller may do). This increment does not implement the full policy engine, tenant resolver, team RBAC, invitations, password reset, MFA, or Entra ID.

## Merge dependencies

Add to existing backend dependencies:

```toml
"pwdlib[argon2]>=0.2,<1.0",
"email-validator>=2.0,<3.0",
```

Retain SQLAlchemy, Alembic, FastAPI, pydantic-settings and psycopg dependencies from MVP1-07. Then:

```bash
cd backend
uv sync --dev
```

## Integration

1. Copy the supplied `core/security.py`, `models/auth.py`, updated `models/identity.py`, `models/__init__.py`, `api/auth.py`, and provisioning service into the existing package namespace. The patch uses `enterprise_agent_platform`; adapt consistently if the existing repository package differs.
2. Merge new Settings fields from `core/config.py` into the existing configuration. Do not overwrite database or application settings added in MVP1-07.
3. Include the router in the existing FastAPI app:

```python
from enterprise_agent_platform.api.auth import router as auth_router

app.include_router(auth_router, prefix="/api/v1")
```

This gives endpoints `/api/v1/auth/login`, `/api/v1/auth/me`, and `/api/v1/auth/logout`. If your existing app already applies `/api/v1` globally, do not apply it twice.
4. Add the migration file `0002_auth_sessions.py` to the existing migrations versions folder. Ensure the migration chain contains `0001_initial_identity.py` from MVP1-07.
5. Run migrations:

```bash
uv run alembic upgrade head
```

6. Create a local development user:

```bash
uv run python scripts/create_local_user.py
```

This script is intended for local development only. It is not a public registration endpoint and does not assign team memberships or platform-admin privileges.

## Configuration

Add to `.env.example`:

```dotenv
SESSION_COOKIE_NAME=eap_session
CSRF_COOKIE_NAME=eap_csrf
SESSION_TTL_HOURS=8
COOKIE_SECURE=false
COOKIE_SAMESITE=strict
```

For HTTPS deployments, set `COOKIE_SECURE=true`. Do not use `false` in production. Keep `SameSite=Strict` unless a reviewed cross-site application flow requires a different policy. Configure CORS with explicit trusted origins and credentials only if frontend and API origins differ.

## API contract

### `POST /api/v1/auth/login`

Request:

```json
{"email":"developer@example.com","password":"your-password"}
```

Success: returns a minimal user profile and sets:
- `eap_session`: HttpOnly, Secure in production, SameSite, Path `/`;
- `eap_csrf`: readable by frontend JavaScript, Secure in production, SameSite, Path `/`.

The raw session token is never returned in JSON or stored in the database. Only its SHA-256 hash is stored.

Invalid credentials return a generic 401 response.

### `GET /api/v1/auth/me`

Requires the session cookie. Returns the current active user's minimal profile.

### `POST /api/v1/auth/logout`

Requires a valid session and matching CSRF cookie + `X-CSRF-Token` header. Revokes the server-side session and clears both cookies.

Frontend must read `eap_csrf` and send its value as `X-CSRF-Token` on logout and future unsafe cookie-authenticated requests.

## Local test

After migration and local user creation, call login with a cookie-aware HTTP client, then call `/auth/me`. For logout, send the CSRF cookie value in `X-CSRF-Token`. Verify the same session cannot be reused after logout.

Run:

```bash
uv run ruff check .
uv run pytest
uv run alembic current
```

## Security requirements and limitations

- Argon2id hashes are salted and parameterized by the password hashing library. Never log passwords or hashes.
- Session IDs are high-entropy random opaque tokens; only SHA-256 hashes are persisted.
- Sessions expire and can be revoked server-side. Add a scheduled cleanup for expired/revoked session rows before production.
- The example does not yet implement login throttling, account lockout, MFA, password reset, forced session rotation, session listing, device management, or audit events. Add rate limiting at a trusted API gateway/reverse proxy before exposing login.
- Do not expose this local-user provisioning script as an HTTP endpoint.
- Do not assign privileged roles during registration. No public registration endpoint is provided.
- Use HTTPS and `COOKIE_SECURE=true` in production.
- Configure exact CORS origins. Never combine credentialed CORS with wildcard origins.
- Protect every future state-changing cookie-authenticated endpoint with CSRF validation. Apply Origin/Referer validation as a supplementary control.
- The current-user response is identity only; it is not a permission decision.
- Do not trust user/team/tenant IDs or roles supplied by the browser.
- Use a separate least-privilege database role for runtime and migration operations.
- This local password provider is behind an intended identity-provider boundary; a future Entra/OIDC integration should replace credential verification while preserving a normalized principal contract.

## Acceptance checklist

- [ ] Dependencies merged and `uv sync --dev` succeeds.
- [ ] Migration `0002_auth_sessions` upgrades successfully.
- [ ] Local provisioning stores an Argon2id hash, not a plaintext password.
- [ ] Correct login creates opaque session and CSRF cookies.
- [ ] Incorrect password and unknown user both return generic 401.
- [ ] `/auth/me` requires a valid, active, unexpired session.
- [ ] Logout rejects missing/incorrect CSRF token.
- [ ] Logout revokes the session and clears cookies.
- [ ] No public registration or privilege assignment endpoint exists.
- [ ] HTTPS cookie settings and exact CORS origins are configured before deployment.

## Git commit

`feat(mvp-1): add native session-based authentication`
