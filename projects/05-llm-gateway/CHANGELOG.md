# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Rust workspace with `gateway-domain`, `gateway-application`, `gateway-infrastructure`, `gateway-api`, and `admin-api` members.
- Strongly typed identity IDs, including user, API key, organization, project, membership, role, permission, and provider IDs.
- Domain value objects for external identities, API key secret hashes, and the RBAC permission catalog.
- Domain entities for `User`, `ApiKey`, `Membership`, and `Role` with lifecycle invariants.
- `IdentityDomainError` covering invalid identifiers, invalid state transitions, revoked keys, and immutable system roles.
- Application-layer principal and resource types for API key, admin, and service callers.
- Domain integration tests covering identity, API key, membership, role, and permission behavior.
- Step 29 security design set, four ADR records, implementation roadmap, and numbered documentation index.
- Root `README.md` and `CONTRIBUTING.md`.

### Changed

- Extended `.gitignore` with Rust build, coverage, and log artifact patterns.
- Updated the Step 11 security, Step 08 admin control plane, and Step 15 testing indexes to reference the Step 29 design set.
- Renamed Step 29 topic directories to `docs/29-security/`, `docs/design/`, and `docs/implementation/` to separate security, design, and implementation document sets.
- Updated markdown links and cross-reference labels after the directory rename.
- Synchronized Step 29 and Step 30 status notes so completed domain work is no longer described as future work.
