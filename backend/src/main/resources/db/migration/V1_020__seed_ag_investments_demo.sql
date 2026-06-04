
-- Seeds V21.1 + V22 pour tests de validite
insert into copropriete_assemblies(id, reference, copropriete_id, title, assembly_type, meeting_date, meeting_time, location, agenda, status, quorum_required, created_at)
select uuid_generate_v4(), 'AG-DEMO-001', c.id, 'AG Ordinaire Residence Sankofa Riviera', 'ORDINARY', current_date + 15, '10:00', 'Salle de reunion Sankofa - Cocody', 'Validation du budget annuel; Travaux peinture; Election du conseil syndical', 'CONVOCATION_SENT', 50, now()
from coproprietes c where c.reference='COP-DEMO-001'
and not exists (select 1 from copropriete_assemblies where reference='AG-DEMO-001');

insert into copropriete_assembly_resolutions(id, assembly_id, title, description, resolution_order, status, created_at)
select uuid_generate_v4(), a.id, 'Validation du budget annuel', 'Approbation du budget annuel de fonctionnement de la copropriete.', 1, 'OPEN', now()
from copropriete_assemblies a where a.reference='AG-DEMO-001'
and not exists (select 1 from copropriete_assembly_resolutions r where r.assembly_id=a.id and r.resolution_order=1);

insert into copropriete_assembly_resolutions(id, assembly_id, title, description, resolution_order, status, created_at)
select uuid_generate_v4(), a.id, 'Travaux de peinture des parties communes', 'Autorisation des travaux de rafraichissement des parties communes.', 2, 'OPEN', now()
from copropriete_assemblies a where a.reference='AG-DEMO-001'
and not exists (select 1 from copropriete_assembly_resolutions r where r.assembly_id=a.id and r.resolution_order=2);

insert into copropriete_assembly_attendance(id, assembly_id, owner_id, lot_id, attendance_status, created_at)
select uuid_generate_v4(), a.id, l.owner_id, l.id, 'PRESENT', now()
from copropriete_assemblies a join copropriete_lots l on l.copropriete_id=a.copropriete_id
where a.reference='AG-DEMO-001' and l.owner_id is not null
and not exists (select 1 from copropriete_assembly_attendance aa where aa.assembly_id=a.id and aa.owner_id=l.owner_id and aa.lot_id=l.id);

insert into investment_opportunities(id, reference, title, description, project_type, location, city, status, target_amount, collected_amount, minimum_ticket, total_parts, available_parts, share_price, expected_roi, contract_template, cover_image_url, created_at)
select uuid_generate_v4(), 'INV-FIN-DEMO-001', 'Residence locative Bassam - Parts investisseurs', 'Projet financier avec achat de parts et distribution de revenus locatifs.', 'FINANCIAL_INVESTMENT', 'Grand-Bassam Azuretti', 'Grand-Bassam', 'OPEN', 500000000, 150000000, 1000000, 500, 350, 1000000, 12.5, 'FINANCIAL_INVESTMENT_CONTRACT', '/api/files/properties/photos/seed_villa_001.jpg', now()
where not exists (select 1 from investment_opportunities where reference='INV-FIN-DEMO-001');

insert into investment_opportunities(id, reference, title, description, project_type, location, city, status, target_amount, collected_amount, minimum_ticket, project_surface_hectares, work_nature, lot_reward_rule, promised_lot_count, promised_lot_surface, estimated_delivery_delay, guarantee_terms, contract_template, cover_image_url, created_at)
select uuid_generate_v4(), 'INV-PREF-DEMO-001', 'Prefinancement Lotissement Lauzoua', 'Prefinancement foncier avec attribution de lots apres travaux et documentation.', 'LAND_PREFINANCING', 'Gbassepe / Lauzoua', 'Divo', 'OPEN', 100000000, 25000000, 5000000, 13.67, 'Layonnage, decapage, morcellement, bornage, lotissement, poteaux electriques, certificat foncier', 'FIXED_LOT', 1, 1315, '24 mois', 'Remboursement ou attribution alternative en cas impossibilite documentee.', 'LAND_PREFINANCING_CONVENTION', '/api/files/properties/photos/seed_land_001.jpg', now()
where not exists (select 1 from investment_opportunities where reference='INV-PREF-DEMO-001');

insert into investment_opportunities(id, reference, title, description, project_type, location, city, status, target_amount, collected_amount, minimum_ticket, project_surface_hectares, work_nature, lot_reward_rule, promised_lot_count, promised_lot_surface, estimated_delivery_delay, guarantee_terms, contract_template, cover_image_url, created_at)
select uuid_generate_v4(), 'INV-TRX-DEMO-001', 'Travaux ouverture de voie Jacqueville', 'Convention travaux contre lots : prestataire remunere en lots selon hectares traites.', 'WORK_FOR_LOTS', 'Taboth Extension - Jacqueville', 'Jacqueville', 'OPEN', 0, 0, 0, 30, 'Ouverture de voie et amenagement foncier', 'HALF_LOT_PER_HECTARE', 15, 400, '2 mois prorogeables', 'Reglement amiable et remboursement des travaux valorises en cas de blocage foncier.', 'WORK_FOR_LOTS_CONVENTION', '/api/files/properties/photos/seed_building_001.jpg', now()
where not exists (select 1 from investment_opportunities where reference='INV-TRX-DEMO-001');

insert into investment_project_accounts(id, opportunity_id, account_reference, balance, status, created_at)
select uuid_generate_v4(), o.id, 'ACC-' || o.reference, o.collected_amount, 'ACTIVE', now()
from investment_opportunities o
where not exists (select 1 from investment_project_accounts a where a.opportunity_id=o.id);

insert into investment_subscriptions(id, reference, opportunity_id, investor_name, investor_email, investor_phone, subscription_type, amount, parts_count, promised_lots, promised_surface, status, contract_status, created_at)
select uuid_generate_v4(), 'SUB-FIN-DEMO-001', o.id, 'Investisseur Demo Parts', 'investisseur.demo@sankofa.local', '0700000101', 'FINANCIAL_INVESTMENT', 10000000, 10, 0, 0, 'VALIDATED', 'SIGNED', now()
from investment_opportunities o where o.reference='INV-FIN-DEMO-001'
and not exists (select 1 from investment_subscriptions where reference='SUB-FIN-DEMO-001');

insert into investment_subscriptions(id, reference, opportunity_id, investor_name, investor_email, investor_phone, subscription_type, amount, parts_count, promised_lots, promised_surface, status, contract_status, created_at)
select uuid_generate_v4(), 'SUB-PREF-DEMO-001', o.id, 'Prefinanceur Demo Lot', 'prefinanceur.demo@sankofa.local', '0700000102', 'LAND_PREFINANCING', 5000000, 0, 1, 1315, 'VALIDATED', 'SIGNED', now()
from investment_opportunities o where o.reference='INV-PREF-DEMO-001'
and not exists (select 1 from investment_subscriptions where reference='SUB-PREF-DEMO-001');
