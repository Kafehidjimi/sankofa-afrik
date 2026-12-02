CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
  kyc_status VARCHAR(30) NOT NULL DEFAULT 'NOT_STARTED',
  trust_score INTEGER NOT NULL DEFAULT 50,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY(user_id, role_id)
);

CREATE TABLE kyc_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_type VARCHAR(40) NOT NULL,
  file_name VARCHAR(180) NOT NULL,
  file_url TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  rejection_reason TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE INDEX idx_kyc_documents_user ON kyc_documents(user_id);

CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(180) NOT NULL,
  description TEXT,
  property_type VARCHAR(40) NOT NULL,
  operation_type VARCHAR(40) NOT NULL,
  price NUMERIC(19,2) NOT NULL,
  surface NUMERIC(12,2),
  city VARCHAR(100),
  district VARCHAR(100),
  address VARCHAR(255),
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  legal_status VARCHAR(30) NOT NULL DEFAULT 'UNKNOWN',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  main_image_url TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_operation_type ON properties(operation_type);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_price ON properties(price);

CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  is_main BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE property_reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id),
  user_id UUID NOT NULL REFERENCES users(id),
  reservation_amount NUMERIC(19,2) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE investment_projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID REFERENCES properties(id),
  title VARCHAR(180) NOT NULL,
  target_amount NUMERIC(19,2) NOT NULL,
  collected_amount NUMERIC(19,2) NOT NULL DEFAULT 0,
  minimum_ticket NUMERIC(19,2) NOT NULL,
  expected_roi NUMERIC(5,2),
  exit_distribution_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE coownerships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL UNIQUE REFERENCES properties(id),
  total_shares INTEGER NOT NULL,
  available_shares INTEGER NOT NULL,
  share_price NUMERIC(19,2) NOT NULL,
  expected_roi NUMERIC(5,2),
  status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE tontine_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id),
  name VARCHAR(180) NOT NULL,
  monthly_contribution NUMERIC(19,2) NOT NULL,
  caution_amount NUMERIC(19,2) NOT NULL,
  max_members INTEGER NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
  start_date DATE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  payment_type VARCHAR(40) NOT NULL,
  payment_method VARCHAR(40) NOT NULL,
  amount NUMERIC(19,2) NOT NULL,
  reference VARCHAR(80) NOT NULL UNIQUE,
  status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP
);

INSERT INTO roles(name, description) VALUES
('SUPER_ADMIN','Accès total'),
('ADMIN','Administration plateforme'),
('CLIENT','Client investisseur'),
('NOTARY','Notaire partenaire'),
('PROMOTER','Promoteur immobilier'),
('PROPERTY_MANAGER','Gestionnaire locatif'),
('ACCOUNTANT','Comptable');

INSERT INTO users(first_name,last_name,email,phone,password_hash,status,kyc_status,trust_score)
VALUES ('Admin','Sankofa','admin@sankofa.local','0700000000','admin123','ACTIVE','APPROVED',100);

INSERT INTO user_roles(user_id, role_id)
SELECT u.id, r.id FROM users u, roles r WHERE u.email='admin@sankofa.local' AND r.name='SUPER_ADMIN';

INSERT INTO properties(title,description,property_type,operation_type,price,surface,city,district,status,legal_status,is_published,main_image_url)
VALUES
('Villa moderne Riviera Golf','Villa familiale haut standing avec jardin et garage.','VILLA','DIRECT_PURCHASE',85000000,320,'Abidjan','Cocody Riviera','PUBLISHED','VERIFIED',true,'https://images.unsplash.com/photo-1564013799919-ab600027ffc6'),
('Résidence locative Bingerville','Projet de copropriété à rendement locatif.','BUILDING','COOWNERSHIP',120000000,680,'Abidjan','Bingerville','PUBLISHED','VERIFIED',true,'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab'),
('Programme immobilier Bassam','Investissement trimestriel avec distribution de sortie.','APARTMENT','INVESTMENT',250000000,1200,'Grand-Bassam','Azuretti','PUBLISHED','UNDER_REVIEW',true,'https://images.unsplash.com/photo-1494526585095-c41746248156'),
('Tontine terrain Songon','Groupe tontine immobilier avec ordre fixe et score de confiance.','LAND','TONTINE',30000000,500,'Abidjan','Songon','PUBLISHED','VERIFIED',true,'https://images.unsplash.com/photo-1500382017468-9049fed747ef');
