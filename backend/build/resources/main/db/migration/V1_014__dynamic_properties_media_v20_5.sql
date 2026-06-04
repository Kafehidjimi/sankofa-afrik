ALTER TABLE properties ADD COLUMN IF NOT EXISTS details_json TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS condition VARCHAR(40) NOT NULL DEFAULT 'NEW';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS eligible_copropriete BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS eligible_investissement BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS property_media (
    id UUID PRIMARY KEY,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    media_type VARCHAR(30) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_mime VARCHAR(120),
    file_size BIGINT,
    category VARCHAR(80),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_property_media_property ON property_media(property_id);
CREATE INDEX IF NOT EXISTS idx_property_media_type ON property_media(media_type);
