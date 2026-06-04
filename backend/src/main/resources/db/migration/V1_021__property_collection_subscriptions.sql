CREATE TABLE IF NOT EXISTS property_collection_subscriptions (
  id UUID PRIMARY KEY,
  reference VARCHAR(80) NOT NULL UNIQUE,
  property_id UUID NOT NULL REFERENCES properties(id),
  user_name VARCHAR(180) NOT NULL,
  user_email VARCHAR(180),
  user_phone VARCHAR(60),
  amount NUMERIC(19,2) NOT NULL DEFAULT 0,
  parts_count INT NOT NULL DEFAULT 0,
  percent_requested NUMERIC(8,4) NOT NULL DEFAULT 0,
  payment_method VARCHAR(50),
  proof_url VARCHAR(255),
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING_ADMIN_VALIDATION',
  validated_at TIMESTAMP,
  validated_by VARCHAR(120),
  created_at TIMESTAMP NOT NULL DEFAULT now(),
  updated_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_property_collection_property ON property_collection_subscriptions(property_id);
CREATE INDEX IF NOT EXISTS idx_property_collection_email ON property_collection_subscriptions(user_email);
