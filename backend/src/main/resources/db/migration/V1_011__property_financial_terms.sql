ALTER TABLE properties
    ADD COLUMN IF NOT EXISTS dossier_fees NUMERIC(19,2) NOT NULL DEFAULT 100000,
    ADD COLUMN IF NOT EXISTS notary_fees NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS advance_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00;

UPDATE properties
SET dossier_fees = COALESCE(dossier_fees, 100000),
    notary_fees = COALESCE(notary_fees, 0),
    advance_rate = COALESCE(advance_rate, 10.00);

CREATE INDEX IF NOT EXISTS idx_properties_financial_terms ON properties(dossier_fees, notary_fees, advance_rate);
