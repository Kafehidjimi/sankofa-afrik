ALTER TABLE acquisition_notary_assignments
    ADD COLUMN IF NOT EXISTS final_sale_amount NUMERIC(19,2),
    ADD COLUMN IF NOT EXISTS notary_fees NUMERIC(19,2),
    ADD COLUMN IF NOT EXISTS registration_fees NUMERIC(19,2),
    ADD COLUMN IF NOT EXISTS final_amount_due NUMERIC(19,2),
    ADD COLUMN IF NOT EXISTS signature_observations TEXT;
