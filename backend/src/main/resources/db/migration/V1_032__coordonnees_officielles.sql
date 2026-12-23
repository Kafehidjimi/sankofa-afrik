-- Coordonnées officielles (celles du pied de page) : on remplace les anciennes valeurs
-- uniquement si l'administrateur ne les a pas déjà modifiées.
UPDATE cms_settings SET value = '+225 27 22 24 75 07' WHERE key = 'phone' AND value IN ('(+225) 05 85 83 33 45', '');
UPDATE cms_settings SET value = '+225 07 49 78 14 85' WHERE key = 'whatsapp' AND value IN ('(+225) 05 85 83 33 45', '');
UPDATE cms_settings SET value = 'Sankofaafrik@gmail.com' WHERE key = 'email' AND value IN ('Otchimouniangoran@gmail.com', '');
