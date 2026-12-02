-- Mise en ligne : on retire du site toutes les données de démonstration.
-- Rien n'est supprimé : les éléments sont seulement archivés / dépubliés,
-- ils restent visibles dans l'admin et peuvent être republiés si besoin.

-- 1. Biens de démonstration (photos de banque d'images ou description « Bien de démonstration »)
UPDATE properties
SET is_published = false,
    is_featured = false,
    status = 'ARCHIVED',
    updated_at = now()
WHERE description LIKE 'Bien de démonstration%'
   OR main_image_url LIKE 'https://images.unsplash.com/%'
   OR main_image_url LIKE '/api/files/properties/photos/seed\_%';

-- 2. Projets d'investissement de démonstration
UPDATE investment_opportunities
SET status = 'ARCHIVED', updated_at = now()
WHERE reference LIKE '%-DEMO-%'
   OR property_id IN (SELECT id FROM properties WHERE status = 'ARCHIVED' AND is_published = false
                      AND (description LIKE 'Bien de démonstration%' OR main_image_url LIKE 'https://images.unsplash.com/%'));

-- 3. Copropriété de démonstration
UPDATE coproprietes
SET status = 'ARCHIVED', updated_at = now()
WHERE reference LIKE 'COP-DEMO-%';
