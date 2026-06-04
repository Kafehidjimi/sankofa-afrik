ALTER TABLE properties ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS bedrooms INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS bathrooms INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS parking_spaces INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS expected_roi NUMERIC(5,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS total_shares INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS available_shares INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS share_price NUMERIC(19,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS funding_target NUMERIC(19,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS funding_collected NUMERIC(19,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS monthly_contribution NUMERIC(19,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS max_members INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS members_count INTEGER;

CREATE INDEX IF NOT EXISTS idx_properties_featured ON properties(is_featured);
CREATE INDEX IF NOT EXISTS idx_properties_city_district ON properties(city, district);

UPDATE properties SET
  is_featured = true,
  bedrooms = 5,
  bathrooms = 6,
  parking_spaces = 2,
  expected_roi = 8.5,
  main_image_url = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1400&auto=format&fit=crop'
WHERE title = 'Villa moderne Riviera Golf';

UPDATE properties SET
  is_featured = true,
  bedrooms = 3,
  bathrooms = 2,
  parking_spaces = 1,
  expected_roi = 7.8,
  total_shares = 1200,
  available_shares = 845,
  share_price = 100000,
  main_image_url = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1400&auto=format&fit=crop'
WHERE title = 'Résidence locative Bingerville';

UPDATE properties SET
  is_featured = true,
  expected_roi = 12.5,
  funding_target = 500000000,
  funding_collected = 320000000,
  main_image_url = 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1400&auto=format&fit=crop'
WHERE title = 'Programme immobilier Bassam';

UPDATE properties SET
  bedrooms = 4,
  bathrooms = 4,
  parking_spaces = 2,
  monthly_contribution = 500000,
  max_members = 12,
  members_count = 8,
  main_image_url = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1400&auto=format&fit=crop'
WHERE title = 'Tontine terrain Songon';

INSERT INTO properties(title,description,property_type,operation_type,price,surface,city,district,status,legal_status,is_published,is_featured,main_image_url,bedrooms,bathrooms,parking_spaces,expected_roi,total_shares,available_shares,share_price)
SELECT 'Immeuble Le Phare','Immeuble locatif premium ouvert à la copropriété. Prix de part variable selon le bien et rendement prévisionnel.','BUILDING','COOWNERSHIP',250000000,900,'Abidjan','Plateau','PUBLISHED','VERIFIED',true,true,'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1400&auto=format&fit=crop',8,8,6,9.1,2500,1700,150000
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE title='Immeuble Le Phare');

INSERT INTO properties(title,description,property_type,operation_type,price,surface,city,district,status,legal_status,is_published,is_featured,main_image_url,expected_roi,funding_target,funding_collected)
SELECT 'Projet Green Valley','Projet immobilier en financement avec distribution trimestrielle et distribution finale à la sortie du projet.','BUILDING','INVESTMENT',500000000,1200,'Abidjan','Bingerville','PUBLISHED','UNDER_REVIEW',true,true,'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1400&auto=format&fit=crop',12.5,500000000,320000000
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE title='Projet Green Valley');

INSERT INTO properties(title,description,property_type,operation_type,price,surface,city,district,status,legal_status,is_published,is_featured,main_image_url,bedrooms,bathrooms,parking_spaces)
SELECT 'Villa Assinie','Villa balnéaire premium disponible en achat direct avec dossier notaire.','VILLA','DIRECT_PURCHASE',70000000,260,'Assinie','Assinie Mafia','PUBLISHED','VERIFIED',true,false,'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1400&auto=format&fit=crop',4,4,2
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE title='Villa Assinie');
