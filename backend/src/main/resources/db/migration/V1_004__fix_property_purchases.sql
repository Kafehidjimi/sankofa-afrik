ALTER TABLE property_purchases
    ADD COLUMN IF NOT EXISTS total_amount NUMERIC(19,2) NOT NULL DEFAULT 0;

ALTER TABLE property_purchases
    ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0;

ALTER TABLE property_purchases
    ALTER COLUMN status TYPE VARCHAR(50);

ALTER TABLE property_purchases
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP;
