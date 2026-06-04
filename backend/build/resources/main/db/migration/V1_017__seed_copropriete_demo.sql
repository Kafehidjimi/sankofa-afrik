-- Demo V21 - copropriete et lots de test pour afficher rapidement le module

insert into coproprietes(id, reference, name, description, address, city, commune, syndic_name, bank_account_label, management_fee, status, created_at)
select uuid_generate_v4(), 'COP-DEMO-001', 'Residence Sankofa Riviera', 'Copropriete demo geree par Sankofa comme syndic.', 'Riviera Palmeraie', 'Abidjan', 'Cocody', 'SANKOFA AFRIK', 'Compte copropriete demo', 150000, 'ACTIVE', now()
where not exists (select 1 from coproprietes where reference = 'COP-DEMO-001');

insert into coproprietaires(id, full_name, email, phone, address, status, created_at)
select uuid_generate_v4(), 'Koffi Jean', 'koffi.demo@sankofa.local', '0700000001', 'Abidjan Cocody', 'ACTIVE', now()
where not exists (select 1 from coproprietaires where email = 'koffi.demo@sankofa.local');

insert into coproprietaires(id, full_name, email, phone, address, status, created_at)
select uuid_generate_v4(), 'Yao Mireille', 'yao.demo@sankofa.local', '0700000002', 'Abidjan Riviera', 'ACTIVE', now()
where not exists (select 1 from coproprietaires where email = 'yao.demo@sankofa.local');

insert into coproprietaires(id, full_name, email, phone, address, status, created_at)
select uuid_generate_v4(), 'Konan Serge', 'konan.demo@sankofa.local', '0700000003', 'Grand-Bassam', 'ACTIVE', now()
where not exists (select 1 from coproprietaires where email = 'konan.demo@sankofa.local');

insert into copropriete_lots(id, copropriete_id, owner_id, lot_reference, lot_type, floor_label, surface, quote_part, lot_value, current_value, estimated_rent, monthly_charge, status, created_at)
select uuid_generate_v4(), c.id, o.id, 'A101', 'APPARTEMENT', '1er étage', 85, 10.0000, 45000000, 48000000, 350000, 35000, 'OCCUPE', now()
from coproprietes c, coproprietaires o
where c.reference='COP-DEMO-001' and o.email='koffi.demo@sankofa.local'
and not exists (select 1 from copropriete_lots l where l.copropriete_id=c.id and l.lot_reference='A101');

insert into copropriete_lots(id, copropriete_id, owner_id, lot_reference, lot_type, floor_label, surface, quote_part, lot_value, current_value, estimated_rent, monthly_charge, status, created_at)
select uuid_generate_v4(), c.id, o.id, 'A102', 'APPARTEMENT', '1er étage', 90, 10.5000, 47000000, 50000000, 375000, 35000, 'OCCUPE', now()
from coproprietes c, coproprietaires o
where c.reference='COP-DEMO-001' and o.email='yao.demo@sankofa.local'
and not exists (select 1 from copropriete_lots l where l.copropriete_id=c.id and l.lot_reference='A102');

insert into copropriete_lots(id, copropriete_id, owner_id, lot_reference, lot_type, floor_label, surface, quote_part, lot_value, current_value, estimated_rent, monthly_charge, status, created_at)
select uuid_generate_v4(), c.id, o.id, 'B201', 'APPARTEMENT', '2e étage', 110, 13.0000, 65000000, 69000000, 500000, 50000, 'OCCUPE', now()
from coproprietes c, coproprietaires o
where c.reference='COP-DEMO-001' and o.email='konan.demo@sankofa.local'
and not exists (select 1 from copropriete_lots l where l.copropriete_id=c.id and l.lot_reference='B201');

insert into copropriete_charges(id, copropriete_id, title, description, charge_type, frequency, amount, due_day, active, created_at)
select uuid_generate_v4(), c.id, 'Gardiennage et securite', 'Gardiennage jour/nuit et surveillance generale.', 'RECURRENT', 'MONTHLY', 120000, 5, true, now()
from coproprietes c where c.reference='COP-DEMO-001'
and not exists (select 1 from copropriete_charges ch where ch.copropriete_id=c.id and ch.title='Gardiennage et securite');

insert into copropriete_charges(id, copropriete_id, title, description, charge_type, frequency, amount, due_day, active, created_at)
select uuid_generate_v4(), c.id, 'Nettoyage parties communes', 'Nettoyage escaliers, parking, cour et espaces communs.', 'RECURRENT', 'MONTHLY', 60000, 5, true, now()
from coproprietes c where c.reference='COP-DEMO-001'
and not exists (select 1 from copropriete_charges ch where ch.copropriete_id=c.id and ch.title='Nettoyage parties communes');
