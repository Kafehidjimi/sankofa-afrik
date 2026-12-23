-- Épargne Pierre : groupes d'épargne immobilière, membres et versements.
CREATE TABLE IF NOT EXISTS epargne_groups (
    id UUID PRIMARY KEY,
    reference VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(180) NOT NULL,
    property_id UUID NULL REFERENCES properties(id) ON DELETE SET NULL,
    property_title VARCHAR(255),
    target_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
    monthly_contribution NUMERIC(19,2) NOT NULL DEFAULT 0,
    max_members INTEGER NOT NULL DEFAULT 10,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS epargne_members (
    id UUID PRIMARY KEY,
    group_id UUID NOT NULL REFERENCES epargne_groups(id) ON DELETE CASCADE,
    user_id UUID NULL REFERENCES users(id),
    member_name VARCHAR(200) NOT NULL,
    member_email VARCHAR(150) NOT NULL,
    rank INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    joined_at TIMESTAMP NOT NULL DEFAULT now(),
    UNIQUE (group_id, member_email)
);

CREATE TABLE IF NOT EXISTS epargne_payments (
    id UUID PRIMARY KEY,
    reference VARCHAR(40) NOT NULL UNIQUE,
    group_id UUID NOT NULL REFERENCES epargne_groups(id) ON DELETE CASCADE,
    member_id UUID NOT NULL REFERENCES epargne_members(id) ON DELETE CASCADE,
    amount NUMERIC(19,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    proof_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    reviewed_at TIMESTAMP,
    reviewed_by VARCHAR(150)
);

CREATE INDEX IF NOT EXISTS idx_epargne_members_email ON epargne_members(member_email);
CREATE INDEX IF NOT EXISTS idx_epargne_payments_group ON epargne_payments(group_id);
