ALTER TABLE kyc_documents
    ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100);

ALTER TABLE kyc_documents
    ADD COLUMN IF NOT EXISTS file_size BIGINT;

ALTER TABLE kyc_documents
    ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id);

ALTER TABLE kyc_documents
    ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP;

ALTER TABLE kyc_documents
    ALTER COLUMN document_type TYPE VARCHAR(50);

ALTER TABLE kyc_documents
    ALTER COLUMN file_name TYPE VARCHAR(255);

ALTER TABLE kyc_documents
    ALTER COLUMN file_url TYPE VARCHAR(255);

ALTER TABLE kyc_documents
    ALTER COLUMN status TYPE VARCHAR(50);

ALTER TABLE kyc_documents
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_kyc_documents_user_id ON kyc_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_documents_status ON kyc_documents(status);
CREATE INDEX IF NOT EXISTS idx_kyc_documents_type ON kyc_documents(document_type);
