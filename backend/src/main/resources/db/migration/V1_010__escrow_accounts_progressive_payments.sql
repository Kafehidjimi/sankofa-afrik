ALTER TABLE property_purchases
    ADD COLUMN IF NOT EXISTS dossier_reference VARCHAR(80),
    ADD COLUMN IF NOT EXISTS dossier_fees NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS notary_fees NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS advance_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS initial_required_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS initial_paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS remaining_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS acquisition_mode VARCHAR(40) NOT NULL DEFAULT 'UNDEFINED';

UPDATE property_purchases
SET dossier_reference = COALESCE(dossier_reference, 'DOS-' || replace(id::text, '-', '')),
    remaining_amount = CASE WHEN remaining_amount = 0 THEN GREATEST(total_amount - paid_amount, 0) ELSE remaining_amount END
WHERE dossier_reference IS NULL OR remaining_amount = 0;

ALTER TABLE property_purchases
    ALTER COLUMN dossier_reference SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_property_purchases_dossier_reference
    ON property_purchases(dossier_reference);

CREATE TABLE IF NOT EXISTS escrow_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_id UUID NOT NULL UNIQUE REFERENCES property_purchases(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    escrow_reference VARCHAR(80) NOT NULL UNIQUE,
    total_expected_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    total_paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    acquisition_paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    fees_paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    remaining_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'CREE',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

INSERT INTO escrow_accounts(id, purchase_id, user_id, escrow_reference, total_expected_amount, total_paid_amount, acquisition_paid_amount, fees_paid_amount, remaining_amount, status, created_at)
SELECT uuid_generate_v4(), p.id, p.buyer_id, 'ESC-' || replace(p.id::text, '-', ''), p.total_amount + p.dossier_fees + p.notary_fees, p.paid_amount, p.paid_amount, 0, GREATEST((p.total_amount + p.dossier_fees + p.notary_fees) - p.paid_amount, 0), 'FONDS_EN_SEQUESTRE', NOW()
FROM property_purchases p
WHERE NOT EXISTS (SELECT 1 FROM escrow_accounts e WHERE e.purchase_id = p.id);

ALTER TABLE payments
    ADD COLUMN IF NOT EXISTS purchase_id UUID REFERENCES property_purchases(id),
    ADD COLUMN IF NOT EXISTS escrow_account_id UUID REFERENCES escrow_accounts(id),
    ADD COLUMN IF NOT EXISTS proof_url VARCHAR(255),
    ADD COLUMN IF NOT EXISTS external_transaction_id VARCHAR(120);

CREATE TABLE IF NOT EXISTS escrow_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    escrow_account_id UUID NOT NULL REFERENCES escrow_accounts(id) ON DELETE CASCADE,
    payment_id UUID REFERENCES payments(id),
    transaction_type VARCHAR(30) NOT NULL DEFAULT 'CREDIT',
    amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    label VARCHAR(180) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payment_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_id UUID NOT NULL UNIQUE REFERENCES property_purchases(id) ON DELETE CASCADE,
    months_count INTEGER NOT NULL DEFAULT 0,
    monthly_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    total_scheduled_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    status VARCHAR(40) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payment_installments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    schedule_id UUID NOT NULL REFERENCES payment_schedules(id) ON DELETE CASCADE,
    due_date DATE NOT NULL,
    due_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_escrow_accounts_user ON escrow_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_escrow_accounts_status ON escrow_accounts(status);
CREATE INDEX IF NOT EXISTS idx_escrow_transactions_account ON escrow_transactions(escrow_account_id);
CREATE INDEX IF NOT EXISTS idx_payment_schedules_purchase ON payment_schedules(purchase_id);
CREATE INDEX IF NOT EXISTS idx_payment_installments_schedule ON payment_installments(schedule_id);
CREATE INDEX IF NOT EXISTS idx_payments_purchase ON payments(purchase_id);
CREATE INDEX IF NOT EXISTS idx_payments_escrow ON payments(escrow_account_id);
