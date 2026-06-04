CREATE TABLE IF NOT EXISTS cms_pages (
    id UUID PRIMARY KEY,
    slug VARCHAR(120) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    subtitle TEXT,
    content TEXT,
    image_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PUBLISHED',
    seo_title VARCHAR(255),
    seo_description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cms_sliders (
    id UUID PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle TEXT,
    image_url TEXT,
    video_url TEXT,
    cta_label VARCHAR(120),
    cta_url VARCHAR(255),
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_services (
    id UUID PRIMARY KEY,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(80),
    image_url TEXT,
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_faq (
    id UUID PRIMARY KEY,
    category VARCHAR(120) NOT NULL,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_testimonials (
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

CREATE TABLE IF NOT EXISTS cms_partners (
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

CREATE TABLE IF NOT EXISTS cms_team (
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

CREATE TABLE IF NOT EXISTS cms_contacts (
    id UUID PRIMARY KEY,
    full_name VARCHAR(180) NOT NULL,
    email VARCHAR(180) NOT NULL,
    phone VARCHAR(80),
    subject VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cms_settings (
    key VARCHAR(120) PRIMARY KEY,
    value TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT now(),
    updated_at TIMESTAMP
);

INSERT INTO cms_pages(id, slug, title, subtitle, content, image_url, status, seo_title, seo_description, created_at)
VALUES
(gen_random_uuid(), 'accueil', 'Investissez, devenez propriétaire', 'Construisons notre avenir ensemble.', 'Sankofa Afrik est une plateforme immobilière sécurisée pour acheter, investir, gérer la copropriété et accéder à la propriété via la tontine.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2400&auto=format&fit=crop', 'PUBLISHED', 'Sankofa Afrik - Immobilier et investissement', 'Acheter, investir, devenir copropriétaire et accéder à la propriété.', now()),
(gen_random_uuid(), 'qui-sommes-nous', 'Qui sommes-nous ?', 'Une plateforme immobilière africaine fondée sur la confiance.', 'Sankofa Afrik démocratise l’accès à la propriété et à l’investissement immobilier en Afrique.', 'https://images.unsplash.com/photo-1556761175-b413da4baf72?q=80&w=2000&auto=format&fit=crop', 'PUBLISHED', 'Qui sommes-nous - Sankofa Afrik', 'Découvrez la vision, la mission et les valeurs de Sankofa Afrik.', now()),
(gen_random_uuid(), 'services', 'Nos services', 'Des solutions immobilières complètes.', 'Achat immobilier, investissement collectif, copropriété, tontine immobilière et accompagnement juridique.', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2000&auto=format&fit=crop', 'PUBLISHED', 'Services - Sankofa Afrik', 'Découvrez les services immobiliers Sankofa Afrik.', now()),
(gen_random_uuid(), 'comment-ca-marche', 'Comment ça marche ?', 'Comprendre les parcours Sankofa étape par étape.', 'FAQ, tutoriels et parcours client pour l’achat, l’investissement, la copropriété et la tontine.', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2000&auto=format&fit=crop', 'PUBLISHED', 'Comment ça marche - Sankofa Afrik', 'Guide complet des parcours Sankofa Afrik.', now()),
(gen_random_uuid(), 'contact', 'Contact', 'Parlez à un conseiller Sankofa.', 'Contactez Sankofa Afrik pour vos projets immobiliers, investissements et demandes d’accompagnement.', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2000&auto=format&fit=crop', 'PUBLISHED', 'Contact - Sankofa Afrik', 'Contactez Sankofa Afrik.', now())
ON CONFLICT (slug) DO NOTHING;

INSERT INTO cms_sliders(id,title,subtitle,image_url,cta_label,cta_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Investissez, devenez propriétaire', 'Achetez, investissez et construisez votre patrimoine immobilier avec Sankofa Afrik.', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2400&auto=format&fit=crop', 'Découvrir les biens', '/marketplace', 1, true, now()),
(gen_random_uuid(), 'Achetez un bien en toute sécurité', 'Dossiers, notaires, contrats premium, paiements et comptes séquestres.', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=2400&auto=format&fit=crop', 'Acheter maintenant', '/marketplace', 2, true, now()),
(gen_random_uuid(), 'Investissez dans l’immobilier', 'Accédez aux opportunités d’investissement, préfinancement et travaux contre lots.', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=2400&auto=format&fit=crop', 'Investir', '/marketplace', 3, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_services(id,title,description,icon,image_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Achat immobilier', 'Achetez terrains, villas, appartements et immeubles avec un workflow sécurisé.', 'Home', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=900&auto=format&fit=crop', 1, true, now()),
(gen_random_uuid(), 'Investissement immobilier', 'Souscrivez à des projets immobiliers par parts, préfinancement ou travaux contre lots.', 'TrendingUp', 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=900&auto=format&fit=crop', 2, true, now()),
(gen_random_uuid(), 'Copropriété', 'Gérez les lots, charges, appels de fonds, paiements et assemblées générales.', 'Users', 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=900&auto=format&fit=crop', 3, true, now()),
(gen_random_uuid(), 'Tontine immobilière', 'Accédez progressivement à la propriété grâce à une tontine digitale structurée.', 'RefreshCw', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=900&auto=format&fit=crop', 4, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_faq(id,category,question,answer,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Achat', 'Comment réserver un bien ?', 'Le client clique sur réserver, un dossier est créé, puis le paiement initial est soumis à validation.', 1, true, now()),
(gen_random_uuid(), 'Investissement', 'Comment acheter des parts ?', 'Le client sélectionne un projet, choisit le nombre de parts ou le montant, puis soumet sa souscription.', 2, true, now()),
(gen_random_uuid(), 'Copropriété', 'Comment sont gérées les charges ?', 'Sankofa génère les appels de fonds et suit les paiements par lot et copropriétaire.', 3, true, now()),
(gen_random_uuid(), 'Paiement', 'Qui valide les paiements ?', 'Les paiements sont validés par l’administration ou automatiquement via API Mobile Money plus tard.', 4, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_testimonials(id,name,title,description,image_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Kouassi A.', 'Investisseur', 'Sankofa m’a permis d’investir progressivement dans l’immobilier avec un suivi clair.', '', 1, true, now()),
(gen_random_uuid(), 'Aminata K.', 'Cliente acquisition', 'Le parcours notaire et contrat m’a rassurée sur la sécurité de mon achat.', '', 2, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_partners(id,name,title,description,image_url,link_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Notaires partenaires', 'Sécurisation juridique', 'Réseau de notaires pour les acquisitions et contrats.', '', '', 1, true, now()),
(gen_random_uuid(), 'Partenaires financiers', 'Paiements et financement', 'Banques et opérateurs Mobile Money.', '', '', 2, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_team(id,name,title,description,image_url,link_url,display_order,active,created_at)
VALUES
(gen_random_uuid(), 'Direction Sankofa', 'Equipe dirigeante', 'Pilotage stratégique et développement immobilier.', '', '', 1, true, now())
ON CONFLICT DO NOTHING;

INSERT INTO cms_settings(key,value,created_at)
VALUES
('phone', '(+225) 05 85 83 33 45', now()),
('email', 'Otchimouniangoran@gmail.com', now()),
('address', '2 Plateaux Vallon, rue Émile Boga Doudou, Immeuble Vanda RDC Appartement 01', now()),
('whatsapp', '(+225) 05 85 83 33 45', now()),
('facebook', '', now()),
('linkedin', '', now()),
('instagram', '', now())
ON CONFLICT (key) DO NOTHING;