INSERT INTO roles (id, name, description, created_at)
SELECT uuid_generate_v4(), 'NOTARY', 'Notaire partenaire Sankofa Afrik', CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'NOTARY');

CREATE TABLE IF NOT EXISTS notaries (
    id UUID PRIMARY KEY,
    user_id UUID UNIQUE REFERENCES users(id),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(30) NOT NULL,
    office_name VARCHAR(180) NOT NULL,
    license_number VARCHAR(80) NOT NULL UNIQUE,
    address VARCHAR(255),
    city VARCHAR(100),
    signature_url VARCHAR(255),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notaries_email ON notaries(email);
CREATE INDEX IF NOT EXISTS idx_notaries_status ON notaries(status);

CREATE TABLE IF NOT EXISTS acquisition_notary_assignments (
    id UUID PRIMARY KEY,
    purchase_id UUID NOT NULL REFERENCES property_purchases(id),
    notary_id UUID NOT NULL REFERENCES notaries(id),
    status VARCHAR(40) NOT NULL DEFAULT 'ASSIGNED',
    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    CONSTRAINT uq_acquisition_notary_purchase UNIQUE (purchase_id)
);

CREATE INDEX IF NOT EXISTS idx_acquisition_notary_purchase ON acquisition_notary_assignments(purchase_id);
CREATE INDEX IF NOT EXISTS idx_acquisition_notary_notary ON acquisition_notary_assignments(notary_id);
CREATE INDEX IF NOT EXISTS idx_acquisition_notary_status ON acquisition_notary_assignments(status);

CREATE TABLE IF NOT EXISTS notary_appointments (
    id UUID PRIMARY KEY,
    assignment_id UUID NOT NULL REFERENCES acquisition_notary_assignments(id),
    appointment_at TIMESTAMP NOT NULL,
    location VARCHAR(255) NOT NULL,
    notes TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'SCHEDULED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notary_appointments_assignment ON notary_appointments(assignment_id);
CREATE INDEX IF NOT EXISTS idx_notary_appointments_status ON notary_appointments(status);
CREATE INDEX IF NOT EXISTS idx_notary_appointments_date ON notary_appointments(appointment_at);
