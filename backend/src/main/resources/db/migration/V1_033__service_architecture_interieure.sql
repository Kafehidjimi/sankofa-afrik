-- Nouveau service : Architecture intérieure (décoration et finitions)
INSERT INTO cms_services(id,title,description,icon,image_url,display_order,active,created_at)
SELECT gen_random_uuid(), 'Architecture intérieure',
       'Décoration intérieure et finitions de vos maisons, assurées par notre spécialiste en architecture intérieure.',
       'Sofa', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1000&auto=format&fit=crop',
       COALESCE((SELECT MAX(display_order) FROM cms_services), 0) + 1, true, now()
WHERE NOT EXISTS (SELECT 1 FROM cms_services WHERE title = 'Architecture intérieure');
