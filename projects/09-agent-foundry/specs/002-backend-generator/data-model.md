# Data Model: Backend & Generator (Weeks 1–3)

## AgentSpec

The agent specification driving all generation - represents the single source of truth for agent configuration, behavior, and output.

**Fields**:
- `id`: Unique identifier for the specification (UUID)
- `version`: Semantic version (X.Y.Z), immutable snapshot per constitution principle IV
- `title`: Human-readable agent title
- `description`: Detailed description of agent purpose and capabilities
- `profile_tier`: Enum [prototype, standard, regulated] - determines baseline controls and governance requirements
- `governance`: Governance metadata including compliance frameworks (gdpr, soc2, hipaa), amendment tracking
- `spec_content`: YAML/JSON content conforming to agentfoundry.io/v1 JSON schema
- `created_at`: Timestamp of specification creation
- `updated_at`: Timestamp of last modification
- `metadata`: Additional key-value pairs for categorization and filtering

**Relationships**:
- **One-to-Many**: Project (one AgentSpec can generate multiple project versions via versioning)
- **One-to-Many**: ValidationRun (one AgentSpec can have multiple validation executions)
- **One-to-Many**: GovernanceAudit (one AgentSpec generates audit records for compliance checks)
- **One-to-Many**: RegistryEntry (one AgentSpec can reference multiple RegistryEntry modules/dependencies)

**Validation Rules** (from FR-001, FR-006):
- Must conform to agentfoundry.io/v1 JSON schema
- Secret scan must pass (no unauthorized secrets detected)
- Profile tier must be valid enum value
- Governance compliance must be declared and verifiable

---

## Project

An agent project instance with metadata tracking the project through its lifecycle.

**Fields**:
- `id`: Unique project identifier (UUID)
- `agent_spec_id`: Foreign key to AgentSpec (the specification that generated this project)
- `title`: Human-readable project title
- `description`: Project description
- `profile_tier`: Enum [prototype, standard, regulated] - inherited from or overridden from AgentSpec
- `version`: Version string, follows immutable snapshot principle (constitution IV)
- `status`: Enum [initializing, ready, generating, completed, failed]
- `tenant_id`: Identifier for multi-tenant isolation
- `created_at`: Timestamp of project creation
- `updated_at`: Timestamp of last status change
- `generation_stats`: Metrics from the generation pipeline (stage durations, checksums, findings)

**Relationships**:
- **Many-to-One**: AgentSpec (project belongs to one specification)
- **Many-to-One**: Tenant (project belongs to one tenant/partition)
- **One-to-Many**: ValidationRun (project has validation execution history)
- **One-to-Many**: GovernanceAudit (project audit trail)
- **One-to-Many**: Artifact (project generates deliverables)

**Validation Rules** (from FR-002, FR-005, FR-009):
- tenant_id must exist in the tenant registry
- profile_tier must align with AgentSpec profile_tier or have valid override
- status transitions must follow valid flow: initializing → ready → generating → completed/failed
- RLS policies must be applicable based on tenant_id

---

## Design

An agent design configuration representing a specific visual and behavioral configuration.

**Fields**:
- `id`: Unique design identifier (UUID)
- `agent_spec_id`: Foreign key to AgentSpec (the specification this design configures)
- `title`: Human-readable design title
- `description`: Design purpose and scope
- `configuration`: JSON object containing design-specific settings (visual layout, behavior preferences, form configurations)
- `is_base_design`: Boolean indicating if this is the base design or a custom variation
- `created_at`: Timestamp of design creation
- `updated_at`: Timestamp of last modification

**Relationships**:
- **Many-to-One**: AgentSpec (design belongs to one specification)
- **One-to-Many**: Project (design can generate multiple project instances)
- **One-to-Many**: CustomHook (design may reference custom hooks/stubs)

**Validation Rules** (from FR-004):
- configuration must be valid JSON
- If is_base_design is true, configuration must conform to base template structure
- If is_base_design is false, configuration must preserve custom/ hook patterns

---

## Tenant

A multi-tenant isolation unit with its own database schema partition. RLS policies ensure query results are filtered by tenant_id.

**Fields**:
- `id`: Unique tenant identifier (UUID)
- `name`: Human-readable tenant name
- `schema_name`: PostgreSQL schema name for data isolation
- `description`: Tenant description and purpose
- `is_active`: Boolean indicating if the tenant is active
- `created_at`: Timestamp of tenant creation
- `updated_at`: Timestamp of last modification

**Relationships**:
- **One-to-Many**: Project (tenant has many projects)
- **One-to-Many**: AgentSpec (tenant may have many specifications)
- **One-to-Many**: ValidationRun (tenant has many validation executions)
- **One-to-Many**: GovernanceAudit (tenant has many audit records)

**Validation Rules** (from FR-009):
- schema_name must be a valid PostgreSQL identifier
- is_active must be boolean
- RLS policies must be creatable on the schema_name

---

## ValidationRun

An execution of the validation pipeline against an AgentSpec, producing a readiness score, blocker identification, and findings report.

**Fields**:
- `id`: Unique validation run identifier (UUID)
- `project_id`: Foreign key to Project (the project being validated)
- `agent_spec_id`: Foreign key to AgentSpec (the specification being validated)
- `readiness_score`: Numerical score 0-100, weighted from readiness rules
- `blocker_count`: Number of critical blocker rules triggered
- `warnings_count`: Number of warning-level findings
- `findings`: Detailed text findings from validation pipeline
- `status`: Enum [pending, running, completed, failed]
- `completed_at`: Timestamp of completion
- `execution_duration_ms`: Time taken for validation execution
- `generated_at`: Timestamp when validation run was created

**Relationships**:
- **Many-to-One**: Project (validation run belongs to one project)
- **Many-to-One**: AgentSpec (validation run evaluates one specification)
- **One-to-Many**: GovernanceAudit (validation run generates audit records)

**Validation Rules** (from FR-003, FR-007):
- readiness_score must be within 0-100 range
- blocker_count and warnings_count must be non-negative integers
- status transitions: pending → running → completed/failed
- execution_duration_ms must be non-negative

---

## GovernanceAudit

An audit record tracking governance compliance checks, including validation rule evaluation, RLS policy applicability, and profile tier conformance.

**Fields**:
- `id`: Unique audit identifier (UUID)
- `validation_run_id`: Foreign key to ValidationRun (the run this audit relates to)
- `agent_spec_id`: Foreign key to AgentSpec (the specification under audit)
- `project_id`: Foreign key to Project (the project under audit, if applicable)
- `tenant_id`: Foreign key to Tenant (the tenant context for the audit)
- `check_type`: Enum [schema_validation, rls_policy, profile_tier, readiness_scoring, custom_hook_preservation]
- `check_result`: Enum [pass, fail, warning, blocker]
- `check_details`: Text description of the check outcome
- `compliance_framework`: Enum [gdpr, soc2, hipaa, none] - if applicable
- `audited_at`: Timestamp of the audit execution

**Relationships**:
- **Many-to-One**: ValidationRun (audit relates to one validation run)
- **Many-to-One**: AgentSpec (audit evaluates one specification)
- **Many-to-One**: Project (audit evaluates one project, optional)
- **Many-to-One**: Tenant (audit occurs within one tenant context)

**Validation Rules** (from FR-010):
- check_type must be valid enum value
- check_result must be valid enum value
- If compliance_framework is set, check_type must be compatible
- audited_at must be valid timestamp

---

## RegistryEntry

A catalogued module, template, or dependency discovered from and referencing the central Registry, ensuring consistent capability extension across the platform.

**Fields**:
- `id`: Unique registry entry identifier (UUID)
- `name`: Human-readable entry name
- `entry_type`: Enum [module, template, dependency, schema, hook] - categorizes the type of entry
- `version`: Version string, follows semantic versioning
- `source`: Identifier of the source Registry service or configuration
- `configuration`: JSON object containing entry-specific configuration
- `is_active`: Boolean indicating if the entry is currently active
- `created_at`: Timestamp of registry entry creation
- `updated_at`: Timestamp of last modification

**Relationships**:
- **One-to-Many**: AgentSpec (specification can reference multiple RegistryEntry modules/dependencies)
- **One-to-Many**: CustomHook (registry entries may define or reference hooks)
- **One-to-Many**: Design (design may reference registry templates)

**Validation Rules** (from FR-002):
- entry_type must be valid enum value
- version must follow semantic versioning format (X.Y.Z)
- source must identify a valid Registry source
- is_active must be boolean

---

## CustomHook

A user-defined hook or stub preserved in the custom/ directory, maintained across the generation pipeline per the hook preservation model.

**Fields**:
- `id`: Unique hook identifier (UUID)
- `name`: Human-readable hook name
- `hook_type`: Enum [pre_start, post_generate, pre_validate, post_validate, other] - categorizes the hook timing
- `specification_id`: Reference to the AgentSpec specification this hook belongs to
- `hook_content`: Text containing the hook implementation (Python function, shell script, etc.)
- `stub_path`: Path within custom/ directory where the hook is preserved
- `is_active`: Boolean indicating if the hook is currently active
- `created_at`: Timestamp of hook creation
- `updated_at`: Timestamp of last modification

**Relationships**:
- **Many-to-One**: AgentSpec (hook belongs to one specification)
- **One-to-Many**: Design (design may reference or incorporate hooks)
- **One-to-Many**: Project (project may include hooks in generated output)

**Validation Rules** (from FR-010):
- hook_type must be valid enum value
- hook_content must not be empty if hook is active
- stub_path must follow custom/ directory structure conventions
- is_active must be boolean

## Relationships Summary

```
AgentSpec ||--o{ Project
AgentSpec ||--o{ ValidationRun
AgentSpec ||--o{ GovernanceAudit
AgentSpec ||--o{ RegistryEntry
AgentSpec ||--o{ CustomHook
Tenant ||--o{ Project}
Tenant ||--o{ ValidationRun}
Tenant ||--o{ GovernanceAudit}
Project ||--o{ ValidationRun}
Project ||--o{ GovernanceAudit}
ValidationRun ||--o{ GovernanceAudit}
Design ||--o{ AgentSpec}
Design ||--o{ CustomHook}
CustomHook ||--o{ AgentSpec}
RegistryEntry ||--o{ AgentSpec}
RegistryEntry ||--o{ CustomHook}
RegistryEntry ||--o{ Design}
```