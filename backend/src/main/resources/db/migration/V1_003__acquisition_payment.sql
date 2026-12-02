CREATE TABLE IF NOT EXISTS property_purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id),
  buyer_id UUID NOT NULL REFERENCES users(id),
  total_amount NUMERIC(19,2) NOT NULL,
  paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
  status VARCHAR(40) NOT NULL DEFAULT 'RESERVED',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS purchase_installments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  purchase_id UUID NOT NULL REFERENCES property_purchases(id) ON DELETE CASCADE,
  due_amount NUMERIC(19,2) NOT NULL,
  paid_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
  due_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_purchases_buyer ON property_purchases(buyer_id);
CREATE INDEX IF NOT EXISTS idx_reservations_user ON property_reservations(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
