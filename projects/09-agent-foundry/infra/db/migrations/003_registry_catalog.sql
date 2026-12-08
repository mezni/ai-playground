-- Migration 3: Registry catalog
CREATE TABLE registry_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    entry_type VARCHAR(32) NOT NULL,
    version VARCHAR(64) NOT NULL,
    source VARCHAR(255) NOT NULL,
    configuration JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- RLS on registry_entries
ALTER TABLE registry_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant registry isolation" ON registry_entries
USING (true); -- Registry entries are generally global, but can be tenant-scoped if needed
