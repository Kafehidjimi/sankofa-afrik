-- Tickets de support et paramètres de l'administration.
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY,
    reference VARCHAR(40) NOT NULL UNIQUE,
    user_id UUID NULL REFERENCES users(id),
    user_email VARCHAR(150) NOT NULL,
    user_name VARCHAR(200),
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    category VARCHAR(40) NOT NULL DEFAULT 'OTHER',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    response TEXT,
    responded_by VARCHAR(150),
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_support_tickets_email ON support_tickets(user_email);

CREATE TABLE IF NOT EXISTS app_settings (
    key VARCHAR(80) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_by VARCHAR(150)
);
