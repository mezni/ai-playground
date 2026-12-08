"""RLS Policy application scripts.

Applies Row Level Security policies to the database tables
for multi-tenant data isolation.
"""

from psycopg2 import sql
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT


def apply_rls_policies(conn):
    """Apply Row Level Security policies to all relevant tables.
    
    Args:
        conn: PostgreSQL connection object.
    """
    # Set RLS on projects table
    conn.set_session(isolation_level=ISOLATION_LEVEL_AUTOCOMMIT)
    with conn.cursor() as cur:
        # Enable RLS on projects if not already enabled
        cur.execute("ALTER TABLE projects ENABLE ROW LEVEL SECURITY IF NOT EXISTS")
        
        # Create/update tenant isolation policy
        cur.execute("""
            CREATE OR REPLACE POLICY tenant_project_isolation ON projects
            USING (tenant_id = current_setting('app.tenant_id'))
            WITH CHECK (tenant_id = current_setting('app.tenant_id'))
        """)
        
        # Apply RLS on designs table
        cur.execute("ALTER TABLE designs ENABLE ROW LEVEL SECURITY IF NOT EXISTS")
        cur.execute("""
            CREATE OR REPLACE POLICY tenant_design_isolation ON designs
            USING (project_id IN (
                SELECT id FROM projects WHERE tenant_id = current_setting('app.tenant_id')
            ))
        """)
        
        # Apply RLS on validation_runs table
        cur.execute("ALTER TABLE validation_runs ENABLE ROW LEVEL SECURITY IF NOT EXISTS")
        cur.execute("""
            CREATE OR REPLACE POLICY tenant_validation_isolation ON validation_runs
            USING (project_id IN (
                SELECT id FROM projects WHERE tenant_id = current_setting('app.tenant_id')
            ))
        """)
        
        # Apply RLS on governance_audits table
        cur.execute("ALTER TABLE governance_audits ENABLE ROW LEVEL SECURITY IF NOT EXISTS")
        cur.execute("""
            CREATE OR REPLACE POLICY tenant_audit_isolation ON governance_audits
            USING (tenant_id = current_setting('app.tenant_id'))
        """)
    
    # Apply indexes
    with conn.cursor() as cur:
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_projects_tenant_id ON projects(tenant_id)
        """)
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)
        """)
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_designs_project_id ON designs(project_id)
        """)
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_validation_runs_project_id ON validation_runs(project_id)
        """)
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_governance_audits_tenant_id ON governance_audits(tenant_id)
        """)
    
    conn.commit()


def remove_rls_policies(conn):
    """Remove Row Level Security policies (for rollback/migration)."""
    with conn.cursor() as cur:
        cur.execute("ALTER TABLE projects DISABLE ROW LEVEL SECURITY IF EXISTS")
        cur.execute("ALTER TABLE designs DISABLE ROW LEVEL SECURITY IF EXISTS")
        cur.execute("ALTER TABLE validation_runs DISABLE ROW LEVEL SECURITY IF EXISTS")
        cur.execute("ALTER TABLE governance_audits DISABLE ROW LEVEL SECURITY IF EXISTS")
    
    # Drop indexes
    with conn.cursor() as cur:
        cur.execute("DROP INDEX IF EXISTS idx_projects_tenant_id")
        cur.execute("DROP INDEX IF EXISTS idx_projects_status")
        cur.execute("DROP INDEX IF EXISTS idx_designs_project_id")
        cur.execute("DROP INDEX IF EXISTS idx_validation_runs_project_id")
        cur.execute("DROP INDEX IF EXISTS idx_governance_audits_tenant_id")
    
    conn.commit()
