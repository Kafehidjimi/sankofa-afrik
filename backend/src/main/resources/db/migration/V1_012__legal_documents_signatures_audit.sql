CREATE TABLE IF NOT EXISTS legal_documents (
    id UUID PRIMARY KEY,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    purchase_id UUID NOT NULL REFERENCES property_purchases(id),
    assignment_id UUID REFERENCES acquisition_notary_assignments(id),
    document_type VARCHAR(40) NOT NULL,
    title VARCHAR(180) NOT NULL,
    reference VARCHAR(120) NOT NULL UNIQUE,
    file_url VARCHAR(255) NOT NULL,
    status VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS legal_signatures (
    id UUID PRIMARY KEY,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    document_id UUID NOT NULL REFERENCES legal_documents(id),
    user_id UUID REFERENCES users(id),
    party VARCHAR(40) NOT NULL,
    status VARCHAR(40) NOT NULL,
    signature_data_url TEXT,
    signed_at TIMESTAMP,
    ip_address VARCHAR(80),
    user_agent VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP,
    actor_type VARCHAR(40) NOT NULL,
    actor_id UUID,
    action VARCHAR(120) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id UUID,
    status VARCHAR(80) NOT NULL DEFAULT 'SUCCESS',
    details TEXT
);

CREATE INDEX IF NOT EXISTS idx_legal_documents_purchase ON legal_documents(purchase_id);
CREATE INDEX IF NOT EXISTS idx_legal_signatures_document ON legal_signatures(document_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
