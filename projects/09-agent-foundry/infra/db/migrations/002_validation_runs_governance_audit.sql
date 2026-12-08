-- Migration 2: Validation runs and governance audit
CREATE TABLE validation_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    agent_spec_id UUID,
    readiness_score INTEGER DEFAULT 0,
    blocker_count INTEGER DEFAULT 0,
    warnings_count INTEGER DEFAULT 0,
    status VARCHAR(32) DEFAULT 'pending',
    findings TEXT,
    executed_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP
);

CREATE TABLE governance_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    validation_run_id UUID REFERENCES validation_runs(id) ON DELETE CASCADE,
    agent_spec_id UUID,
    project_id UUID REFERENCES projects(id),
    tenant_id UUID,
    check_type VARCHAR(64) NOT NULL,
    check_result VARCHAR(32) NOT NULL,
    check_details TEXT,
    compliance_framework VARCHAR(32) DEFAULT 'none',
    audited_at TIMESTAMP DEFAULT NOW()
);

-- RLS on governance_audits
ALTER TABLE governance_audits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant governance audit isolation" ON governance_audits
USING (tenant_id = current_setting('app.tenant_id'));
