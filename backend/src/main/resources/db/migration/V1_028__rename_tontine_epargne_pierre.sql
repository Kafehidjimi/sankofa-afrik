-- Renommage commercial : "Tontine" devient "Épargne Pierre" dans les contenus affichés.
-- Les identifiants techniques (operation_type 'TONTINE', table tontine_groups) restent inchangés.

UPDATE cms_services SET
  title = 'Épargne Pierre',
  description = 'Épargnez progressivement pour accéder à la propriété immobilière en toute sécurité.',
  icon = 'Wallet'
WHERE title = 'Tontine immobilière';

UPDATE cms_pages SET content = REPLACE(content, 'via la tontine', 'via l’Épargne Pierre')
WHERE slug = 'accueil';

UPDATE cms_pages SET content = REPLACE(content, 'tontine immobilière', 'Épargne Pierre')
WHERE slug = 'services';

UPDATE cms_pages SET content = REPLACE(content, 'la copropriété et la tontine', 'la copropriété et l’Épargne Pierre')
WHERE slug = 'comment-ca-marche';

UPDATE properties SET
  title = 'Épargne Pierre terrain Songon',
  description = REPLACE(description, 'Groupe tontine immobilier', 'Groupe Épargne Pierre')
WHERE title = 'Tontine terrain Songon';

UPDATE accounting_accounts SET name = 'Compte Épargne Pierre'
WHERE reference = 'ACC-TONTINE' AND name = 'Compte tontines';
