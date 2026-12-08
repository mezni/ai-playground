-- Migration 4: RLS policies and indexes
-- Indexes for performance
CREATE INDEX idx_projects_tenant_id ON projects(tenant_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_designs_project_id ON designs(project_id);
CREATE INDEX idx_validation_runs_project_id ON validation_runs(project_id);
CREATE INDEX idx_governance_audits_tenant_id ON governance_audits(tenant_id);
CREATE INDEX idx_governance_audits_check_type ON governance_audits(check_type);

-- RLS policies for comprehensive tenant isolation
-- Policy for projects table
CREATE POLICY "projects_select" ON projects FOR SELECT USING (tenant_id = current_setting('app.tenant_id'));
CREATE POLICY "projects_insert" ON projects FOR INSERT WITH CHECK (tenant_id = current_setting('app.tenant_id'));
CREATE POLICY "projects_update" ON projects FOR UPDATE USING (tenant_id = current_setting('app.tenant_id'));

-- RLS policies for designs table
CREATE POLICY "designs_select" ON designs FOR SELECT USING (project_id IN (SELECT id FROM projects WHERE tenant_id = current_setting('app.tenant_id')));
CREATE POLICY "designs_insert" ON designs FOR INSERT WITH CHECK (project_id IN (SELECT id FROM projects WHERE tenant_id = current_setting('app.tenant_id')));

-- RLS policies for validation_runs table
CREATE POLICY "validation_runs_select" ON validation_runs FOR SELECT USING (project_id IN (SELECT id FROM projects WHERE tenant_id = current_setting('app.tenant_id')));

-- RLS policies for governance_audits table (already created)
-- RLS policies for registry_entries table (already created)

-- Trigger to set tenant_id on insert
CREATE OR REPLACE FUNCTION set_tenant_id()
RETURNS TRIGGER AS \$\$
BEGIN
    NEW.tenant_id := current_setting('app.tenant_id');
    RETURN NEW;
END;
\$\$ LANGUAGE plpgsql;

-- Apply trigger to projects table
DROP TRIGGER IF set_tenant_id_trigger ON projects;
CREATE TRIGGER set_tenant_id_trigger BEFORE INSERT ON projects
    FOR EACH ROW EXECUTE FUNCTION set_tenant_id();
