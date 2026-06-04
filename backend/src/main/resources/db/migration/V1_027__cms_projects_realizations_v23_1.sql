CREATE TABLE IF NOT EXISTS cms_realizations (
    id UUID PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    title VARCHAR(180),
    description TEXT,
    image_url TEXT,
    link_url TEXT,
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

INSERT INTO cms_pages(id, slug, title, subtitle, content, image_url, status, seo_title, seo_description, created_at)
VALUES
(gen_random_uuid(), 'nos-projets', 'Nos projets', 'Réalisations et projets en cours.', 'Découvrez les projets livrés par Sankofa Afrik et les opportunités actuellement ouvertes.', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2200&auto=format&fit=crop', 'PUBLISHED', 'Nos projets - Sankofa Afrik', 'Réalisations et projets en cours de Sankofa Afrik.', now()),
(gen_random_uuid(), 'realisations', 'Nos réalisations', 'Des projets concrets déjà réalisés.', 'Projets livrés, programmes immobiliers, lotissements et références Sankofa Afrik.', 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=2000&auto=format&fit=crop', 'PUBLISHED', 'Réalisations - Sankofa Afrik', 'Découvrez les projets réalisés par Sankofa Afrik.', now()),
(gen_random_uuid(), 'projets-en-cours', 'Projets en cours', 'Collectes et opportunités actives.', 'Projets en cours de financement, investissements, préfinancements et travaux contre lots.', 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2000&auto=format&fit=crop', 'PUBLISHED', 'Projets en cours - Sankofa Afrik', 'Suivez les opportunités d’investissement Sankofa Afrik.', now())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO cms_realizations(id,name,title,description,image_url,link_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Résidence Les Palmiers', 'Projet livré', 'Programme résidentiel sécurisé avec accompagnement juridique, suivi documentaire et expérience client structurée.', 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1400&auto=format&fit=crop', '', 1, true, now()),
(gen_random_uuid(), 'Lotissement Lauzoua', 'Aménagement foncier', 'Travaux fonciers, bornage, préparation de lots et suivi des documents pour la mise en valeur du site.', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1400&auto=format&fit=crop', '', 2, true, now()),
(gen_random_uuid(), 'Immeuble Sankofa Yopougon', 'Projet structuré', 'Actif immobilier destiné à l’investissement collectif avec suivi de collecte et reporting financier.', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1400&auto=format&fit=crop', '', 3, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_services(id,title,description,icon,image_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Assistance notariale', 'Affectation notaire, vérifications juridiques, rendez-vous, signatures et génération de contrats premium.', 'FileCheck2', 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=900&auto=format&fit=crop', 5, true, now()),
(gen_random_uuid(), 'Comptes séquestres', 'Séparation des fonds, paiements validés, suivi du reste à payer et traçabilité comptable complète.', 'Landmark', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=900&auto=format&fit=crop', 6, true, now())
ON CONFLICT DO NOTHING;
