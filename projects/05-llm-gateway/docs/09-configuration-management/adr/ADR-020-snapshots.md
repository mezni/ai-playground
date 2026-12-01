# ADR-020: Configuration Snapshots

- Status: Proposed
- Date: 2026-11-28
- Governance decision ID: ADR-020-03

## Context

Inference instances need a complete and internally consistent runtime configuration. Incremental updates to providers, models, aliases, routing, and limits can expose partially applied state.

## Decision

Use a complete immutable `ConfigurationSnapshot` as the runtime representation.

- Snapshot is built from validated domain state.
- Snapshot is canonicalized and checksummed.
- Snapshot contains credential references, not secrets.
- Snapshot is not a direct serialization of database tables.
- Instances validate and apply the full snapshot.

## Alternatives Considered

| Alternative | Reason rejected |
|---|---|
| Incremental runtime mutations | Partial state and inconsistent reads |
| Database table serialization | Leaks storage shape into runtime |
| Event payload as runtime state | Notification delivery is not authoritative |

## Consequences

Positive:

- Runtime consistency within an instance.
- Simple version and checksum validation.
- Clear boundary between domain state and runtime representation.

Negative:

- Snapshot building must be carefully designed.
- Larger payloads than incremental deltas.
- Schema versioning is required.

## Related

- `../configuration-snapshots.md`
- `../configuration-domain-model.md`
- `../dynamic-reloading.md`
