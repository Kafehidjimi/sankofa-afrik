ALTER TABLE acquisition_notary_assignments
    ADD COLUMN IF NOT EXISTS contract_reference VARCHAR(80);

ALTER TABLE acquisition_notary_assignments
    ADD COLUMN IF NOT EXISTS contract_url VARCHAR(255);

ALTER TABLE acquisition_notary_assignments
    ADD COLUMN IF NOT EXISTS signed_at TIMESTAMP;

ALTER TABLE acquisition_notary_assignments
    ADD COLUMN IF NOT EXISTS final_payment_unlocked BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_acquisition_notary_contract_reference
    ON acquisition_notary_assignments(contract_reference);
