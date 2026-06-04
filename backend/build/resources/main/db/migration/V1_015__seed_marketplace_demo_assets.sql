-- V20.5.2 - Seed marketplace demo avec biens et fichiers locaux
-- Les fichiers sont inclus dans backend/uploads/properties/photos et backend/uploads/properties/documents.

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'Terrain viabilisé Bingerville 01','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Bingerville, Riviera. Illustrations fournies pour tests locaux.','LAND','DIRECT_PURCHASE',18000000,1000,'Bingerville','Riviera','Riviera, Bingerville','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_land_01_1.jpg','{"lotissement": "Lotissement Sankofa Bingerville", "numeroLot": "LOT-001", "titre": "ACD / Titre foncier en vérification", "viabilise": true, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'Terrain viabilisé Plateau 02','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Plateau, Riviera. Illustrations fournies pour tests locaux.','LAND','DIRECT_PURCHASE',45000000,500,'Plateau','Riviera','Riviera, Plateau','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_land_02_1.jpg','{"lotissement": "Lotissement Sankofa Plateau", "numeroLot": "LOT-002", "titre": "ACD / Titre foncier en vérification", "viabilise": true, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'Terrain viabilisé Yopougon 03','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Yopougon, Centre. Illustrations fournies pour tests locaux.','LAND','DIRECT_PURCHASE',32000000,400,'Yopougon','Centre','Centre, Yopougon','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_land_03_1.jpg','{"lotissement": "Lotissement Sankofa Yopougon", "numeroLot": "LOT-003", "titre": "ACD / Titre foncier en vérification", "viabilise": true, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'Terrain viabilisé Grand-Bassam 04','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Grand-Bassam, Angré. Illustrations fournies pour tests locaux.','LAND','DIRECT_PURCHASE',32000000,400,'Grand-Bassam','Angré','Angré, Grand-Bassam','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_land_04_1.jpg','{"lotissement": "Lotissement Sankofa Grand-Bassam", "numeroLot": "LOT-004", "titre": "ACD / Titre foncier en vérification", "viabilise": true, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'Terrain viabilisé Grand-Bassam 05','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Grand-Bassam, Angré. Illustrations fournies pour tests locaux.','LAND','DIRECT_PURCHASE',25000000,400,'Grand-Bassam','Angré','Angré, Grand-Bassam','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_land_05_1.jpg','{"lotissement": "Lotissement Sankofa Grand-Bassam", "numeroLot": "LOT-005", "titre": "ACD / Titre foncier en vérification", "viabilise": true, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'Terrain agricole Cocody 06','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Cocody, Akouédo. Illustrations fournies pour tests locaux.','AGRICULTURAL_LAND','DIRECT_PURCHASE',15000000,15000,'Cocody','Akouédo','Akouédo, Cocody','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_agricultural_land_06_1.jpg','{"lotissement": "Lotissement Sankofa Cocody", "numeroLot": "LOT-006", "titre": "ACD / Titre foncier en vérification", "viabilise": false, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'Terrain agricole Marcory 07','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Marcory, Akouédo. Illustrations fournies pour tests locaux.','AGRICULTURAL_LAND','DIRECT_PURCHASE',15000000,15000,'Marcory','Akouédo','Akouédo, Marcory','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_agricultural_land_07_1.jpg','{"lotissement": "Lotissement Sankofa Marcory", "numeroLot": "LOT-007", "titre": "ACD / Titre foncier en vérification", "viabilise": false, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'Terrain agricole Yopougon 08','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Yopougon, Riviera. Illustrations fournies pour tests locaux.','AGRICULTURAL_LAND','DIRECT_PURCHASE',15000000,10000,'Yopougon','Riviera','Riviera, Yopougon','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_agricultural_land_08_1.jpg','{"lotissement": "Lotissement Sankofa Yopougon", "numeroLot": "LOT-008", "titre": "ACD / Titre foncier en vérification", "viabilise": false, "accesRoute": true}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'Villa duplex Plateau 09','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Plateau, Riviera. Illustrations fournies pour tests locaux.','DUPLEX','DIRECT_PURCHASE',85000000,450,'Plateau','Riviera','Riviera, Plateau','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_duplex_09_1.jpg','{"chambres": 4, "douches": 3, "salons": 1, "garage": true, "jardin": true, "surfaceBatie": 247}','NEW',false,false,4,3,1,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'Villa basse Bingerville 10','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Bingerville, Zone 4. Illustrations fournies pour tests locaux.','LOW_VILLA','DIRECT_PURCHASE',70000000,450,'Bingerville','Zone 4','Zone 4, Bingerville','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_low_villa_10_1.jpg','{"chambres": 3, "douches": 5, "salons": 1, "garage": true, "jardin": true, "surfaceBatie": 247}','NEW',false,false,3,5,2,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'Villa basse Assinie 11','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Assinie, Riviera. Illustrations fournies pour tests locaux.','LOW_VILLA','DIRECT_PURCHASE',70000000,300,'Assinie','Riviera','Riviera, Assinie','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_low_villa_11_1.jpg','{"chambres": 3, "douches": 5, "salons": 1, "garage": true, "jardin": true, "surfaceBatie": 165}','NEW',false,false,3,5,1,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'Villa basse Songon 12','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Songon, Centre. Illustrations fournies pour tests locaux.','LOW_VILLA','DIRECT_PURCHASE',85000000,600,'Songon','Centre','Centre, Songon','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_low_villa_12_1.jpg','{"chambres": 3, "douches": 5, "salons": 2, "garage": true, "jardin": true, "surfaceBatie": 330}','NEW',false,false,3,5,2,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'Villa moderne Anyama 13','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Anyama, Centre. Illustrations fournies pour tests locaux.','VILLA','DIRECT_PURCHASE',85000000,250,'Anyama','Centre','Centre, Anyama','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_villa_13_1.jpg','{"chambres": 4, "douches": 5, "salons": 1, "garage": true, "jardin": true, "surfaceBatie": 137}','NEW',false,false,4,5,1,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'Appartement standing Grand-Bassam 14','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Grand-Bassam, Palmeraie. Illustrations fournies pour tests locaux.','APARTMENT','DIRECT_PURCHASE',48000000,120,'Grand-Bassam','Palmeraie','Palmeraie, Grand-Bassam','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_apartment_14_1.jpg','{"chambres": 2, "douches": 3, "etage": 4, "balcon": true, "parking": true, "ascenseur": false}','NEW',false,false,2,3,1,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'd2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'Appartement standing Grand-Bassam 15','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Grand-Bassam, Riviera. Illustrations fournies pour tests locaux.','APARTMENT','DIRECT_PURCHASE',35000000,100,'Grand-Bassam','Riviera','Riviera, Grand-Bassam','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_apartment_15_1.jpg','{"chambres": 2, "douches": 3, "etage": 5, "balcon": true, "parking": true, "ascenseur": true}','NEW',false,false,2,3,2,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'Appartement standing Songon 16','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Songon, Palmeraie. Illustrations fournies pour tests locaux.','APARTMENT','DIRECT_PURCHASE',28000000,150,'Songon','Palmeraie','Palmeraie, Songon','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_apartment_16_1.jpg','{"chambres": 2, "douches": 3, "etage": 3, "balcon": true, "parking": true, "ascenseur": true}','NEW',false,false,2,3,2,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='5545361e-ece5-56ab-ab90-0ae23794a472'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'Appartement standing Songon 17','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Songon, Zone 4. Illustrations fournies pour tests locaux.','APARTMENT','DIRECT_PURCHASE',28000000,80,'Songon','Zone 4','Zone 4, Songon','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_apartment_17_1.jpg','{"chambres": 3, "douches": 2, "etage": 2, "balcon": true, "parking": true, "ascenseur": true}','NEW',false,false,3,2,2,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'Appartement standing Abidjan 18','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Abidjan, Akouédo. Illustrations fournies pour tests locaux.','APARTMENT','DIRECT_PURCHASE',48000000,150,'Abidjan','Akouédo','Akouédo, Abidjan','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_apartment_18_1.jpg','{"chambres": 2, "douches": 2, "etage": 4, "balcon": true, "parking": true, "ascenseur": true}','NEW',false,false,2,2,2,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'Immeuble Sankofa Yopougon 19','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Yopougon, Palmeraie. Illustrations fournies pour tests locaux.','BUILDING','INVESTMENT',180000000,900,'Yopougon','Palmeraie','Palmeraie, Yopougon','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_building_19_1.jpg','{"niveaux": 5, "appartements": 12, "bureaux": 0, "magasins": 3, "parking": 6, "revenusLocatifsEstimes": 2500000}','NEW',false,true,NULL,NULL,6,11.00,100000,250000,10.00,NULL,NULL,NULL,180000000,62999999
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'Immeuble Sankofa Assinie 20','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Assinie, Zone 4. Illustrations fournies pour tests locaux.','BUILDING','COOWNERSHIP',500000000,900,'Assinie','Zone 4','Zone 4, Assinie','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_building_20_1.jpg','{"niveaux": 3, "appartements": 16, "bureaux": 2, "magasins": 0, "parking": 15, "revenusLocatifsEstimes": 4500000}','NEW',true,false,NULL,NULL,15,8.50,100000,250000,10.00,1000,900,100000,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='59346294-480a-519e-a14f-83ca33fa3e22'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'Immeuble Sankofa Cocody 21','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Cocody, Mafia. Illustrations fournies pour tests locaux.','BUILDING','COOWNERSHIP',350000000,900,'Cocody','Mafia','Mafia, Cocody','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_building_21_1.jpg','{"niveaux": 3, "appartements": 20, "bureaux": 2, "magasins": 2, "parking": 6, "revenusLocatifsEstimes": 2500000}','NEW',true,false,NULL,NULL,6,9.20,100000,250000,10.00,2500,2400,100000,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'Immeuble Sankofa Grand-Bassam 22','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Grand-Bassam, Mafia. Illustrations fournies pour tests locaux.','BUILDING','COOWNERSHIP',180000000,600,'Grand-Bassam','Mafia','Mafia, Grand-Bassam','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_building_22_1.jpg','{"niveaux": 3, "appartements": 16, "bureaux": 4, "magasins": 2, "parking": 10, "revenusLocatifsEstimes": 2500000}','NEW',true,false,NULL,NULL,10,9.20,100000,250000,10.00,1000,500,150000,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'Immeuble Sankofa Abidjan 23','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Abidjan, Vallon. Illustrations fournies pour tests locaux.','BUILDING','COOWNERSHIP',250000000,600,'Abidjan','Vallon','Vallon, Abidjan','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_building_23_1.jpg','{"niveaux": 3, "appartements": 16, "bureaux": 2, "magasins": 0, "parking": 6, "revenusLocatifsEstimes": 2500000}','NEW',true,false,NULL,NULL,6,12.50,100000,250000,10.00,1500,1400,150000,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'Bureau professionnel Assinie 24','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Assinie, Riviera. Illustrations fournies pour tests locaux.','OFFICE','DIRECT_PURCHASE',75000000,70,'Assinie','Riviera','Riviera, Assinie','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_office_24_1.jpg','{"pieces": 2, "vitrine": true, "parking": false, "surfaceCommerciale": 70}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'Bureau professionnel Bingerville 25','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Bingerville, Palmeraie. Illustrations fournies pour tests locaux.','OFFICE','DIRECT_PURCHASE',50000000,100,'Bingerville','Palmeraie','Palmeraie, Bingerville','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_office_25_1.jpg','{"pieces": 2, "vitrine": true, "parking": true, "surfaceCommerciale": 100}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'Bureau professionnel Bingerville 26','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Bingerville, Riviera. Illustrations fournies pour tests locaux.','OFFICE','DIRECT_PURCHASE',75000000,220,'Bingerville','Riviera','Riviera, Bingerville','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_office_26_1.jpg','{"pieces": 4, "vitrine": true, "parking": true, "surfaceCommerciale": 220}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'Bureau professionnel Marcory 27','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Marcory, Mafia. Illustrations fournies pour tests locaux.','OFFICE','DIRECT_PURCHASE',75000000,150,'Marcory','Mafia','Mafia, Marcory','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_office_27_1.jpg','{"pieces": 2, "vitrine": true, "parking": false, "surfaceCommerciale": 150}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT '01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'Local commercial Songon 28','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Songon, Vallon. Illustrations fournies pour tests locaux.','COMMERCIAL_SPACE','DIRECT_PURCHASE',25000000,130,'Songon','Vallon','Vallon, Songon','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_commercial_space_28_1.jpg','{"pieces": 3, "vitrine": true, "parking": false, "surfaceCommerciale": 130}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'Local commercial Plateau 29','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Plateau, Mafia. Illustrations fournies pour tests locaux.','COMMERCIAL_SPACE','DIRECT_PURCHASE',25000000,90,'Plateau','Mafia','Mafia, Plateau','PUBLISHED','VERIFIED',true,true,'/api/files/properties/photos/seed_commercial_space_29_1.jpg','{"pieces": 4, "vitrine": true, "parking": false, "surfaceCommerciale": 90}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid);

INSERT INTO properties(id,title,description,property_type,operation_type,price,surface,city,district,address,status,legal_status,is_published,is_featured,main_image_url,details_json,condition,eligible_copropriete,eligible_investissement,bedrooms,bathrooms,parking_spaces,expected_roi,dossier_fees,notary_fees,advance_rate,total_shares,available_shares,share_price,funding_target,funding_collected)
SELECT 'd3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'Local commercial Cocody 30','Bien de démonstration Sankofa pour alimenter la marketplace. Localisation: Cocody, Angré. Illustrations fournies pour tests locaux.','COMMERCIAL_SPACE','DIRECT_PURCHASE',45000000,130,'Cocody','Angré','Angré, Cocody','PUBLISHED','VERIFIED',true,false,'/api/files/properties/photos/seed_commercial_space_30_1.jpg','{"pieces": 3, "vitrine": true, "parking": false, "surfaceCommerciale": 130}','NEW',false,false,NULL,NULL,NULL,NULL,100000,250000,10.00,NULL,NULL,NULL,NULL,NULL
WHERE NOT EXISTS (SELECT 1 FROM properties WHERE id='d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'a765a7b9-0edc-5738-808a-04089d485b5a'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'/api/files/properties/photos/seed_land_01_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='a765a7b9-0edc-5738-808a-04089d485b5a'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'c17b0035-dd72-5f7a-ae58-d869fe15ffaf'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'/api/files/properties/photos/seed_land_01_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='c17b0035-dd72-5f7a-ae58-d869fe15ffaf'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'd78a2140-bc6b-5749-8eb0-25be9b66a4fe'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'/api/files/properties/photos/seed_land_01_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='d78a2140-bc6b-5749-8eb0-25be9b66a4fe'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '937eee7b-e55d-50bb-99b2-28e6dbc14652'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'/api/files/properties/photos/seed_land_02_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='937eee7b-e55d-50bb-99b2-28e6dbc14652'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '98082238-28fe-5a83-8a40-1d42052f0b60'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'/api/files/properties/photos/seed_land_02_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='98082238-28fe-5a83-8a40-1d42052f0b60'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '61431a52-5c03-5de9-a430-8bc5e4c10f81'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'/api/files/properties/photos/seed_land_02_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='61431a52-5c03-5de9-a430-8bc5e4c10f81'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '64d92120-33dc-5691-8e07-82d8753cf8e3'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'/api/files/properties/photos/seed_land_03_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='64d92120-33dc-5691-8e07-82d8753cf8e3'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '9707c985-75c1-5314-af37-f063aa758da8'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'/api/files/properties/photos/seed_land_03_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='9707c985-75c1-5314-af37-f063aa758da8'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '88abc05b-7986-5c93-a5ce-8cee8a1dcb2f'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'/api/files/properties/photos/seed_land_03_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='88abc05b-7986-5c93-a5ce-8cee8a1dcb2f'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'b7415324-66aa-5173-9ac1-ad83845ba3e0'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'/api/files/properties/photos/seed_land_04_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='b7415324-66aa-5173-9ac1-ad83845ba3e0'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '3bcf5c73-7865-571d-b1d3-6f63f1ed30dc'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'/api/files/properties/photos/seed_land_04_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='3bcf5c73-7865-571d-b1d3-6f63f1ed30dc'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '6abf6134-9109-5ca4-b20c-03045871928b'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'/api/files/properties/photos/seed_land_04_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='6abf6134-9109-5ca4-b20c-03045871928b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '4fb96d8d-df0d-59e2-97ae-55982c44a0de'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'/api/files/properties/photos/seed_land_05_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='4fb96d8d-df0d-59e2-97ae-55982c44a0de'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'f1cb48f1-8d0c-583b-9eb7-f69dcad765d3'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'/api/files/properties/photos/seed_land_05_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='f1cb48f1-8d0c-583b-9eb7-f69dcad765d3'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'd7b2c649-6079-5bd9-b799-edc05b949a5a'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'/api/files/properties/photos/seed_land_05_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='d7b2c649-6079-5bd9-b799-edc05b949a5a'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '4adf5487-4df1-5e8b-9dd1-e11bf29cef8b'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'/api/files/properties/photos/seed_agricultural_land_06_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='4adf5487-4df1-5e8b-9dd1-e11bf29cef8b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '4a17c9de-c7cc-5afe-b517-22e083c92496'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'/api/files/properties/photos/seed_agricultural_land_06_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='4a17c9de-c7cc-5afe-b517-22e083c92496'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '24a6d791-d304-5096-b097-74ac5eb74dee'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'/api/files/properties/photos/seed_agricultural_land_06_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='24a6d791-d304-5096-b097-74ac5eb74dee'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '83630ff1-1fbc-5e26-8f6f-a482ed65db56'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'/api/files/properties/photos/seed_agricultural_land_07_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='83630ff1-1fbc-5e26-8f6f-a482ed65db56'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '9f59f7bf-f220-5652-ba99-c5fad410509b'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'/api/files/properties/photos/seed_agricultural_land_07_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='9f59f7bf-f220-5652-ba99-c5fad410509b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '13fcd042-0cc8-54c6-ab73-fee49edba6c8'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'/api/files/properties/photos/seed_agricultural_land_07_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='13fcd042-0cc8-54c6-ab73-fee49edba6c8'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'a65c40ef-b16a-5584-9f2f-97e9970d3c32'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'/api/files/properties/photos/seed_agricultural_land_08_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='a65c40ef-b16a-5584-9f2f-97e9970d3c32'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'd55da711-dc5c-5705-9ded-c6650e79ce19'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'/api/files/properties/photos/seed_agricultural_land_08_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='d55da711-dc5c-5705-9ded-c6650e79ce19'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '1e6ccad4-77fc-593e-ad8d-bb7e373cb8c7'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'/api/files/properties/photos/seed_agricultural_land_08_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='1e6ccad4-77fc-593e-ad8d-bb7e373cb8c7'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '6fe1e8e2-57b3-5a83-b73b-cec30c44a9fe'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'/api/files/properties/photos/seed_duplex_09_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='6fe1e8e2-57b3-5a83-b73b-cec30c44a9fe'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '1d806dde-eac7-5724-a6f0-d6764b0eb281'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'/api/files/properties/photos/seed_duplex_09_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='1d806dde-eac7-5724-a6f0-d6764b0eb281'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'd227dba8-aceb-53a9-a38f-f753f7354575'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'/api/files/properties/photos/seed_duplex_09_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='d227dba8-aceb-53a9-a38f-f753f7354575'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'eb7c5dcc-81ad-5372-b2ec-f75cab473c5e'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'/api/files/properties/photos/seed_low_villa_10_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='eb7c5dcc-81ad-5372-b2ec-f75cab473c5e'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'a5a9b35c-954b-5c3d-8102-7518574fc855'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'/api/files/properties/photos/seed_low_villa_10_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='a5a9b35c-954b-5c3d-8102-7518574fc855'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '5aef9fbc-f67a-5887-8160-effb5978c4d7'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'/api/files/properties/photos/seed_low_villa_10_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='5aef9fbc-f67a-5887-8160-effb5978c4d7'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '74ddbec8-7a2b-58ae-94c8-3800c1cb2698'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'/api/files/properties/photos/seed_low_villa_11_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='74ddbec8-7a2b-58ae-94c8-3800c1cb2698'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'cacf0a7c-29ae-5385-b5e4-2446f7ac844e'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'/api/files/properties/photos/seed_low_villa_11_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='cacf0a7c-29ae-5385-b5e4-2446f7ac844e'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'c14ef7fd-6128-5598-b764-2e07d74e0b4f'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'/api/files/properties/photos/seed_low_villa_11_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='c14ef7fd-6128-5598-b764-2e07d74e0b4f'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '92aade44-c49b-5549-a4e0-6f5166934c5b'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'/api/files/properties/photos/seed_low_villa_12_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='92aade44-c49b-5549-a4e0-6f5166934c5b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'b0ee6ac7-d6da-5afc-9e89-c3c1cb186f8b'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'/api/files/properties/photos/seed_low_villa_12_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='b0ee6ac7-d6da-5afc-9e89-c3c1cb186f8b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '40354b98-6913-5683-b5f6-b22701f487f2'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'/api/files/properties/photos/seed_low_villa_12_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='40354b98-6913-5683-b5f6-b22701f487f2'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '2b96a415-3a9f-5f19-bb06-2e0096a00e23'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'/api/files/properties/photos/seed_villa_13_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='2b96a415-3a9f-5f19-bb06-2e0096a00e23'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '47df2712-4707-506a-b7b9-7196e41bc432'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'/api/files/properties/photos/seed_villa_13_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='47df2712-4707-506a-b7b9-7196e41bc432'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'e90d055c-eb51-598b-9f4d-a4a8ef028c90'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'/api/files/properties/photos/seed_villa_13_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='e90d055c-eb51-598b-9f4d-a4a8ef028c90'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '9dd7c93d-0d92-5e83-be23-239061023b2f'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'/api/files/properties/photos/seed_apartment_14_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='9dd7c93d-0d92-5e83-be23-239061023b2f'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '26a93289-9539-5d7a-87a0-ecef58b51419'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'/api/files/properties/photos/seed_apartment_14_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='26a93289-9539-5d7a-87a0-ecef58b51419'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '6ccab6db-23e9-5d51-99c8-c65442b1e171'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'/api/files/properties/photos/seed_apartment_14_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='6ccab6db-23e9-5d51-99c8-c65442b1e171'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'f0f53239-55a5-58f8-ba4a-72b69e35e352'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'/api/files/properties/photos/seed_apartment_15_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='f0f53239-55a5-58f8-ba4a-72b69e35e352'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'b166286f-c2a1-59b0-8025-05630056ae66'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'/api/files/properties/photos/seed_apartment_15_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='b166286f-c2a1-59b0-8025-05630056ae66'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '2a7305ed-9b1f-52a1-a71f-6832a69c3b40'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'/api/files/properties/photos/seed_apartment_15_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='2a7305ed-9b1f-52a1-a71f-6832a69c3b40'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '53171c07-71ff-5438-8c52-98c786992d96'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'/api/files/properties/photos/seed_apartment_16_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='53171c07-71ff-5438-8c52-98c786992d96'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '69a4eca6-728f-53b1-a029-d533fd8daf2e'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'/api/files/properties/photos/seed_apartment_16_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='69a4eca6-728f-53b1-a029-d533fd8daf2e'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '635a936d-2be5-52bd-a141-59b21f7f388a'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'/api/files/properties/photos/seed_apartment_16_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='635a936d-2be5-52bd-a141-59b21f7f388a'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'cdfe8dfa-272d-5f53-a55d-203579a6064c'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'/api/files/properties/photos/seed_apartment_17_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='cdfe8dfa-272d-5f53-a55d-203579a6064c'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '27df5d4d-bf0e-5e0c-9e16-beef3be1bc33'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'/api/files/properties/photos/seed_apartment_17_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='27df5d4d-bf0e-5e0c-9e16-beef3be1bc33'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '096a577c-a70e-5269-a807-aca3ae5abe05'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'/api/files/properties/photos/seed_apartment_17_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='096a577c-a70e-5269-a807-aca3ae5abe05'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'e9356077-7165-5d59-b3ed-4e38bfe5ceab'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'/api/files/properties/photos/seed_apartment_18_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='e9356077-7165-5d59-b3ed-4e38bfe5ceab'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '54356ad5-c8bb-558e-bec3-a0b31afe7e86'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'/api/files/properties/photos/seed_apartment_18_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='54356ad5-c8bb-558e-bec3-a0b31afe7e86'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '39a5ed50-446e-540f-88e1-af145426d6e8'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'/api/files/properties/photos/seed_apartment_18_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='39a5ed50-446e-540f-88e1-af145426d6e8'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '7878a16b-2760-5dff-9df5-d22336f21e35'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'/api/files/properties/photos/seed_building_19_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='7878a16b-2760-5dff-9df5-d22336f21e35'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '14a6bffb-25af-5ac8-8c30-3b042c7b8dae'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'/api/files/properties/photos/seed_building_19_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='14a6bffb-25af-5ac8-8c30-3b042c7b8dae'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'ea18c53e-2fb7-521a-984f-8177a6cc599c'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'/api/files/properties/photos/seed_building_19_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='ea18c53e-2fb7-521a-984f-8177a6cc599c'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '44366682-d002-5d29-9319-00d054a8602e'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'/api/files/properties/photos/seed_building_20_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='44366682-d002-5d29-9319-00d054a8602e'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '70b8b96f-4e45-5bd7-ba85-3fda027272f9'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'/api/files/properties/photos/seed_building_20_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='70b8b96f-4e45-5bd7-ba85-3fda027272f9'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'a960c92e-e21e-5475-94bd-d07c82d1e2ef'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'/api/files/properties/photos/seed_building_20_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='a960c92e-e21e-5475-94bd-d07c82d1e2ef'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'ae9c399c-9695-5e9d-8561-dd9759e3cac5'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'/api/files/properties/photos/seed_building_21_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='ae9c399c-9695-5e9d-8561-dd9759e3cac5'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '26706fd4-0054-5f1b-8b21-90267fc847cf'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'/api/files/properties/photos/seed_building_21_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='26706fd4-0054-5f1b-8b21-90267fc847cf'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'de51cbce-1caa-5e2e-90d9-01a9e63e08e7'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'/api/files/properties/photos/seed_building_21_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='de51cbce-1caa-5e2e-90d9-01a9e63e08e7'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '7d08fd91-f870-54c0-a35a-311e12a057d1'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'/api/files/properties/photos/seed_building_22_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='7d08fd91-f870-54c0-a35a-311e12a057d1'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '5488ba18-c2a6-56dc-9f76-cf32352d1ac5'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'/api/files/properties/photos/seed_building_22_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='5488ba18-c2a6-56dc-9f76-cf32352d1ac5'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'b34414ca-c4c0-5cfc-b454-ea79bd5a6dfd'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'/api/files/properties/photos/seed_building_22_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='b34414ca-c4c0-5cfc-b454-ea79bd5a6dfd'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '540382b1-73b1-5354-8380-16919bd6bdc2'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'/api/files/properties/photos/seed_building_23_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='540382b1-73b1-5354-8380-16919bd6bdc2'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'b234bb1f-dfe0-5d64-93d9-be8e3f9ff99b'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'/api/files/properties/photos/seed_building_23_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='b234bb1f-dfe0-5d64-93d9-be8e3f9ff99b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'e05b8548-d6d7-5da1-885e-2f77413515d3'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'/api/files/properties/photos/seed_building_23_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='e05b8548-d6d7-5da1-885e-2f77413515d3'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '51841c75-a550-5c7a-a721-bfe3eb650ec3'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'/api/files/properties/photos/seed_office_24_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='51841c75-a550-5c7a-a721-bfe3eb650ec3'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'dae19837-63e9-58f6-9db2-afbffe68a2ac'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'/api/files/properties/photos/seed_office_24_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='dae19837-63e9-58f6-9db2-afbffe68a2ac'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '85f84c2d-c698-5a38-820f-9f887d2e66d0'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'/api/files/properties/photos/seed_office_24_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='85f84c2d-c698-5a38-820f-9f887d2e66d0'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '712ed7d8-adcb-56e2-9a04-9d260a04f9db'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'/api/files/properties/photos/seed_office_25_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='712ed7d8-adcb-56e2-9a04-9d260a04f9db'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '2d4c6a14-e0ec-5deb-8730-9a9441c980d1'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'/api/files/properties/photos/seed_office_25_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='2d4c6a14-e0ec-5deb-8730-9a9441c980d1'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'a3c26ea7-5368-5adb-9f5e-43d79c48af4b'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'/api/files/properties/photos/seed_office_25_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='a3c26ea7-5368-5adb-9f5e-43d79c48af4b'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT 'e7468fe6-b951-5c85-bf17-5ca2a3104a95'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'/api/files/properties/photos/seed_office_26_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='e7468fe6-b951-5c85-bf17-5ca2a3104a95'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '36eb38d3-255e-5186-8056-59477fd95099'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'/api/files/properties/photos/seed_office_26_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='36eb38d3-255e-5186-8056-59477fd95099'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '4a4bdecb-2922-5360-aa15-fd08723477c0'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'/api/files/properties/photos/seed_office_26_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='4a4bdecb-2922-5360-aa15-fd08723477c0'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '14e8a0b7-12b2-5b99-8ed5-7027e78114fd'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'/api/files/properties/photos/seed_office_27_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='14e8a0b7-12b2-5b99-8ed5-7027e78114fd'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '286be224-81b1-5a28-b0b3-c7ce5b07c51f'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'/api/files/properties/photos/seed_office_27_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='286be224-81b1-5a28-b0b3-c7ce5b07c51f'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '44440572-4954-5169-9a4a-586296a42c7d'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'/api/files/properties/photos/seed_office_27_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='44440572-4954-5169-9a4a-586296a42c7d'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '6409bc2f-98c8-52db-9141-97c3d1a8b513'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'/api/files/properties/photos/seed_commercial_space_28_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='6409bc2f-98c8-52db-9141-97c3d1a8b513'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '8e561ef8-80f1-5235-b2f5-1825702156dc'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'/api/files/properties/photos/seed_commercial_space_28_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='8e561ef8-80f1-5235-b2f5-1825702156dc'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '760db7ff-288a-5d79-bc6f-7c54545201b3'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'/api/files/properties/photos/seed_commercial_space_28_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='760db7ff-288a-5d79-bc6f-7c54545201b3'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '418c7abe-756b-5ad7-b44d-ce3c5dca15e7'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'/api/files/properties/photos/seed_commercial_space_29_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='418c7abe-756b-5ad7-b44d-ce3c5dca15e7'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '3be7a11e-e2ef-5841-bb81-a7463b026eab'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'/api/files/properties/photos/seed_commercial_space_29_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='3be7a11e-e2ef-5841-bb81-a7463b026eab'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '96302382-1e85-5fbd-be56-6f63af53e51c'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'/api/files/properties/photos/seed_commercial_space_29_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='96302382-1e85-5fbd-be56-6f63af53e51c'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '74f62bbe-05e0-539b-a29e-759a65349af5'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'/api/files/properties/photos/seed_commercial_space_30_1.jpg',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='74f62bbe-05e0-539b-a29e-759a65349af5'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '07ffa8cf-96a5-541b-a932-7add9953e96a'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'/api/files/properties/photos/seed_commercial_space_30_2.jpg',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='07ffa8cf-96a5-541b-a932-7add9953e96a'::uuid);

INSERT INTO property_images(id,property_id,url,is_main,sort_order)
SELECT '1f0c9145-b0aa-5fa7-8b32-ed0725fe7caf'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'/api/files/properties/photos/seed_commercial_space_30_3.jpg',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_images WHERE id='1f0c9145-b0aa-5fa7-8b32-ed0725fe7caf'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '07cace09-70a9-521e-a802-e1ed1f3489ee'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'PHOTO','seed_land_01_1.jpg','/api/files/properties/photos/seed_land_01_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='07cace09-70a9-521e-a802-e1ed1f3489ee'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2ac8ea74-bcce-511d-9c21-379074084723'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'PHOTO','seed_land_01_2.jpg','/api/files/properties/photos/seed_land_01_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2ac8ea74-bcce-511d-9c21-379074084723'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f666d9b2-a542-5dab-8ff7-16910ce67e4d'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'PHOTO','seed_land_01_3.jpg','/api/files/properties/photos/seed_land_01_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f666d9b2-a542-5dab-8ff7-16910ce67e4d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '7178612f-f3f1-5d3c-9c55-4c702d16d4b5'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'DOCUMENT','seed_plan_land_01.png','/api/files/properties/documents/seed_plan_land_01.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='7178612f-f3f1-5d3c-9c55-4c702d16d4b5'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9fce057e-f8ad-5fdc-8b49-24b569cc44da'::uuid,'867ef348-f231-5d6a-89fc-2cf443ffa138'::uuid,'DOCUMENT','seed_brochure_land_01.pdf','/api/files/properties/documents/seed_brochure_land_01.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9fce057e-f8ad-5fdc-8b49-24b569cc44da'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f6c09e68-639c-5102-ad69-fb989a23c916'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'PHOTO','seed_land_02_1.jpg','/api/files/properties/photos/seed_land_02_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f6c09e68-639c-5102-ad69-fb989a23c916'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f9d07c26-32b8-5576-a140-163f80eab521'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'PHOTO','seed_land_02_2.jpg','/api/files/properties/photos/seed_land_02_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f9d07c26-32b8-5576-a140-163f80eab521'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '105e22fb-ef9d-5c5c-b29a-68a1f91dc85e'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'PHOTO','seed_land_02_3.jpg','/api/files/properties/photos/seed_land_02_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='105e22fb-ef9d-5c5c-b29a-68a1f91dc85e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '194cb765-96d3-564f-8c10-bc954eeb02db'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'DOCUMENT','seed_plan_land_02.png','/api/files/properties/documents/seed_plan_land_02.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='194cb765-96d3-564f-8c10-bc954eeb02db'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'e2952d85-a3c0-588a-a444-3389eb736e0c'::uuid,'fca92fb9-2345-5c5a-bc6c-5ab52b48d6f5'::uuid,'DOCUMENT','seed_brochure_land_02.pdf','/api/files/properties/documents/seed_brochure_land_02.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='e2952d85-a3c0-588a-a444-3389eb736e0c'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6c7e952a-90d0-5147-9105-a540b72f62b6'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'PHOTO','seed_land_03_1.jpg','/api/files/properties/photos/seed_land_03_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6c7e952a-90d0-5147-9105-a540b72f62b6'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'a9889599-b7e8-5a3c-bde7-20462f207009'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'PHOTO','seed_land_03_2.jpg','/api/files/properties/photos/seed_land_03_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='a9889599-b7e8-5a3c-bde7-20462f207009'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '271be7ed-bc8c-5222-8f5b-afc31fff5e48'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'PHOTO','seed_land_03_3.jpg','/api/files/properties/photos/seed_land_03_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='271be7ed-bc8c-5222-8f5b-afc31fff5e48'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2f8ed6f0-b2ac-5750-912b-17438b3aac99'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'DOCUMENT','seed_plan_land_03.png','/api/files/properties/documents/seed_plan_land_03.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2f8ed6f0-b2ac-5750-912b-17438b3aac99'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '3db35ddd-ba9f-59e3-8f73-5ef9546da084'::uuid,'ffea29bf-275a-552a-8caa-7d16c95d4d69'::uuid,'DOCUMENT','seed_brochure_land_03.pdf','/api/files/properties/documents/seed_brochure_land_03.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='3db35ddd-ba9f-59e3-8f73-5ef9546da084'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ac8d4e77-28c7-54ab-a375-6ae44a139c9d'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'PHOTO','seed_land_04_1.jpg','/api/files/properties/photos/seed_land_04_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ac8d4e77-28c7-54ab-a375-6ae44a139c9d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'd0495bbf-f532-5585-ae62-5a57f9e361cf'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'PHOTO','seed_land_04_2.jpg','/api/files/properties/photos/seed_land_04_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='d0495bbf-f532-5585-ae62-5a57f9e361cf'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '59c2917f-d5d9-5905-b33f-868c37bdf246'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'PHOTO','seed_land_04_3.jpg','/api/files/properties/photos/seed_land_04_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='59c2917f-d5d9-5905-b33f-868c37bdf246'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'aa79c57f-f970-5e48-9b84-1a1c472c2748'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'DOCUMENT','seed_plan_land_04.png','/api/files/properties/documents/seed_plan_land_04.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='aa79c57f-f970-5e48-9b84-1a1c472c2748'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6bcdf53a-983c-51bc-bee5-392e930c436d'::uuid,'ee76ba5c-2361-56f7-b023-770ae603ed00'::uuid,'DOCUMENT','seed_brochure_land_04.pdf','/api/files/properties/documents/seed_brochure_land_04.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6bcdf53a-983c-51bc-bee5-392e930c436d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '5029e8b2-9b27-5186-a46e-a0f76362ce1d'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'PHOTO','seed_land_05_1.jpg','/api/files/properties/photos/seed_land_05_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='5029e8b2-9b27-5186-a46e-a0f76362ce1d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6bf8cba5-5796-5d86-a843-2597d94455d6'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'PHOTO','seed_land_05_2.jpg','/api/files/properties/photos/seed_land_05_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6bf8cba5-5796-5d86-a843-2597d94455d6'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '5aafe5e4-0166-5f86-8088-251ca347f44d'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'PHOTO','seed_land_05_3.jpg','/api/files/properties/photos/seed_land_05_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='5aafe5e4-0166-5f86-8088-251ca347f44d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '981c403c-7d11-5114-888e-a9f3e519cf62'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'DOCUMENT','seed_plan_land_05.png','/api/files/properties/documents/seed_plan_land_05.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='981c403c-7d11-5114-888e-a9f3e519cf62'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6c452ef0-40d5-56ef-8738-7542d35f0af8'::uuid,'dd9e64f5-84f9-52c4-8586-cc2c4b1b0c6d'::uuid,'DOCUMENT','seed_brochure_land_05.pdf','/api/files/properties/documents/seed_brochure_land_05.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6c452ef0-40d5-56ef-8738-7542d35f0af8'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'a5ceb6d4-fc32-50dd-a4c7-630e0b985b54'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'PHOTO','seed_agricultural_land_06_1.jpg','/api/files/properties/photos/seed_agricultural_land_06_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='a5ceb6d4-fc32-50dd-a4c7-630e0b985b54'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '5d4aad61-0cc9-52d0-a74e-7af45caab23e'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'PHOTO','seed_agricultural_land_06_2.jpg','/api/files/properties/photos/seed_agricultural_land_06_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='5d4aad61-0cc9-52d0-a74e-7af45caab23e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '68dac2c2-11c0-5e9f-8cc3-ece773eb435a'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'PHOTO','seed_agricultural_land_06_3.jpg','/api/files/properties/photos/seed_agricultural_land_06_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='68dac2c2-11c0-5e9f-8cc3-ece773eb435a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'c9e806cd-7c02-5475-8a13-a3f0a374ba60'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'DOCUMENT','seed_plan_agricultural_land_06.png','/api/files/properties/documents/seed_plan_agricultural_land_06.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='c9e806cd-7c02-5475-8a13-a3f0a374ba60'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '0bc856f5-9c70-56f6-80a7-0b1be4a1e757'::uuid,'a819c426-cdfc-5c3a-9f6b-ac0eeafe368b'::uuid,'DOCUMENT','seed_brochure_agricultural_land_06.pdf','/api/files/properties/documents/seed_brochure_agricultural_land_06.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='0bc856f5-9c70-56f6-80a7-0b1be4a1e757'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '658ec14a-2af3-5685-9517-06adbc5e169b'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'PHOTO','seed_agricultural_land_07_1.jpg','/api/files/properties/photos/seed_agricultural_land_07_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='658ec14a-2af3-5685-9517-06adbc5e169b'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'b2829812-905a-5cb5-b627-3957f901c1f1'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'PHOTO','seed_agricultural_land_07_2.jpg','/api/files/properties/photos/seed_agricultural_land_07_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='b2829812-905a-5cb5-b627-3957f901c1f1'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '09df4e10-b72d-563c-8412-679ce66d5006'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'PHOTO','seed_agricultural_land_07_3.jpg','/api/files/properties/photos/seed_agricultural_land_07_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='09df4e10-b72d-563c-8412-679ce66d5006'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2933db04-935c-55d1-b7b1-2704dbd22c46'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'DOCUMENT','seed_plan_agricultural_land_07.png','/api/files/properties/documents/seed_plan_agricultural_land_07.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2933db04-935c-55d1-b7b1-2704dbd22c46'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '02d14f63-de88-5f4f-b986-6cbac15315a3'::uuid,'669811d8-b2c3-58ab-aa33-0878c22e3db4'::uuid,'DOCUMENT','seed_brochure_agricultural_land_07.pdf','/api/files/properties/documents/seed_brochure_agricultural_land_07.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='02d14f63-de88-5f4f-b986-6cbac15315a3'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '13ca03ec-c6ef-5c1c-9cf1-56a3f3a586b9'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'PHOTO','seed_agricultural_land_08_1.jpg','/api/files/properties/photos/seed_agricultural_land_08_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='13ca03ec-c6ef-5c1c-9cf1-56a3f3a586b9'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '4cef65ba-44d0-5b81-a16c-57325f1b77ea'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'PHOTO','seed_agricultural_land_08_2.jpg','/api/files/properties/photos/seed_agricultural_land_08_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='4cef65ba-44d0-5b81-a16c-57325f1b77ea'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'dc8a995a-c9d1-5057-9ab0-c112bba12dbc'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'PHOTO','seed_agricultural_land_08_3.jpg','/api/files/properties/photos/seed_agricultural_land_08_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='dc8a995a-c9d1-5057-9ab0-c112bba12dbc'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '905f6d8c-6a80-5d3e-88e6-bd94dd8bb6e5'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'DOCUMENT','seed_plan_agricultural_land_08.png','/api/files/properties/documents/seed_plan_agricultural_land_08.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='905f6d8c-6a80-5d3e-88e6-bd94dd8bb6e5'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '82e66605-1992-5433-9f1e-10040b7be96e'::uuid,'528ffc7a-0113-5aed-8131-5c66dce735ea'::uuid,'DOCUMENT','seed_brochure_agricultural_land_08.pdf','/api/files/properties/documents/seed_brochure_agricultural_land_08.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='82e66605-1992-5433-9f1e-10040b7be96e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'bb7c5f97-5611-5cd2-a960-dbcd598f1ff6'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'PHOTO','seed_duplex_09_1.jpg','/api/files/properties/photos/seed_duplex_09_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='bb7c5f97-5611-5cd2-a960-dbcd598f1ff6'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ab075edf-be46-5aba-b1b0-af27ed99871a'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'PHOTO','seed_duplex_09_2.jpg','/api/files/properties/photos/seed_duplex_09_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ab075edf-be46-5aba-b1b0-af27ed99871a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ffaf2e0a-25ac-5531-9846-b3207ad01a8e'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'PHOTO','seed_duplex_09_3.jpg','/api/files/properties/photos/seed_duplex_09_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ffaf2e0a-25ac-5531-9846-b3207ad01a8e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '157be22d-c4e7-5226-9f50-a95f5c31546c'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'DOCUMENT','seed_plan_duplex_09.png','/api/files/properties/documents/seed_plan_duplex_09.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='157be22d-c4e7-5226-9f50-a95f5c31546c'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '09f7e777-a210-5a79-9361-5d6e91247628'::uuid,'69ca5ab6-5e64-59bc-9671-07a061b49701'::uuid,'DOCUMENT','seed_brochure_duplex_09.pdf','/api/files/properties/documents/seed_brochure_duplex_09.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='09f7e777-a210-5a79-9361-5d6e91247628'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '3a7c284c-56b7-5d82-84ce-bc81561c6ac9'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'PHOTO','seed_low_villa_10_1.jpg','/api/files/properties/photos/seed_low_villa_10_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='3a7c284c-56b7-5d82-84ce-bc81561c6ac9'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6ad202ef-05c6-5855-a54e-72c70758b483'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'PHOTO','seed_low_villa_10_2.jpg','/api/files/properties/photos/seed_low_villa_10_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6ad202ef-05c6-5855-a54e-72c70758b483'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9c475ffa-4307-5689-8736-54865ec60ce7'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'PHOTO','seed_low_villa_10_3.jpg','/api/files/properties/photos/seed_low_villa_10_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9c475ffa-4307-5689-8736-54865ec60ce7'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'b527ad26-8afe-5cef-b755-9c25f5507472'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'DOCUMENT','seed_plan_low_villa_10.png','/api/files/properties/documents/seed_plan_low_villa_10.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='b527ad26-8afe-5cef-b755-9c25f5507472'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f1585e56-ea53-54bd-9c86-9960e0e2c88a'::uuid,'c4921c5b-73c6-51ce-92a3-0f66fb34e51a'::uuid,'DOCUMENT','seed_brochure_low_villa_10.pdf','/api/files/properties/documents/seed_brochure_low_villa_10.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f1585e56-ea53-54bd-9c86-9960e0e2c88a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'fff812b6-8d6f-592e-ab7e-cf9e67616068'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'PHOTO','seed_low_villa_11_1.jpg','/api/files/properties/photos/seed_low_villa_11_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='fff812b6-8d6f-592e-ab7e-cf9e67616068'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '34b7fcde-5a69-5a4a-a6df-edc3d1aa3661'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'PHOTO','seed_low_villa_11_2.jpg','/api/files/properties/photos/seed_low_villa_11_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='34b7fcde-5a69-5a4a-a6df-edc3d1aa3661'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '83ae76a9-ad96-52e9-9614-eb0e6ce51e8c'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'PHOTO','seed_low_villa_11_3.jpg','/api/files/properties/photos/seed_low_villa_11_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='83ae76a9-ad96-52e9-9614-eb0e6ce51e8c'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '7af95688-0009-5539-a7f1-65ef60658498'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'DOCUMENT','seed_plan_low_villa_11.png','/api/files/properties/documents/seed_plan_low_villa_11.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='7af95688-0009-5539-a7f1-65ef60658498'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '71fb7edf-50a7-5446-986c-450656358287'::uuid,'8a249e2a-0df7-54a6-aec2-9c3053706d54'::uuid,'DOCUMENT','seed_brochure_low_villa_11.pdf','/api/files/properties/documents/seed_brochure_low_villa_11.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='71fb7edf-50a7-5446-986c-450656358287'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '917cbeea-3994-52cf-aa2a-1b0737a9674d'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'PHOTO','seed_low_villa_12_1.jpg','/api/files/properties/photos/seed_low_villa_12_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='917cbeea-3994-52cf-aa2a-1b0737a9674d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2671ef9c-7ae1-53d0-8f1a-c7a3ad969ffc'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'PHOTO','seed_low_villa_12_2.jpg','/api/files/properties/photos/seed_low_villa_12_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2671ef9c-7ae1-53d0-8f1a-c7a3ad969ffc'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f6766dbc-0998-55d2-89a3-d6767da9a2dc'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'PHOTO','seed_low_villa_12_3.jpg','/api/files/properties/photos/seed_low_villa_12_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f6766dbc-0998-55d2-89a3-d6767da9a2dc'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'a6e8c694-7559-5a67-a7f2-4d06c9c2e265'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'DOCUMENT','seed_plan_low_villa_12.png','/api/files/properties/documents/seed_plan_low_villa_12.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='a6e8c694-7559-5a67-a7f2-4d06c9c2e265'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '16ec41a7-f91d-5776-b680-c50e966c4978'::uuid,'870f8913-6651-5ba2-8a7d-b9ad44bcfe89'::uuid,'DOCUMENT','seed_brochure_low_villa_12.pdf','/api/files/properties/documents/seed_brochure_low_villa_12.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='16ec41a7-f91d-5776-b680-c50e966c4978'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'd44047a7-b419-503d-80a6-0a74ab407b2b'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'PHOTO','seed_villa_13_1.jpg','/api/files/properties/photos/seed_villa_13_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='d44047a7-b419-503d-80a6-0a74ab407b2b'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '1a3bbb0b-c1be-5a4b-a6cb-e47552319d10'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'PHOTO','seed_villa_13_2.jpg','/api/files/properties/photos/seed_villa_13_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='1a3bbb0b-c1be-5a4b-a6cb-e47552319d10'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '4f53364b-2b02-50ff-beed-065c6165e5a6'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'PHOTO','seed_villa_13_3.jpg','/api/files/properties/photos/seed_villa_13_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='4f53364b-2b02-50ff-beed-065c6165e5a6'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '357449c7-e2c8-56b4-b5ca-0069e46fa02f'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'DOCUMENT','seed_plan_villa_13.png','/api/files/properties/documents/seed_plan_villa_13.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='357449c7-e2c8-56b4-b5ca-0069e46fa02f'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '58451969-35c1-5aaa-9ff5-cd7d9152e5c6'::uuid,'73adda93-f211-5edc-bd73-97f404cb3ec5'::uuid,'DOCUMENT','seed_brochure_villa_13.pdf','/api/files/properties/documents/seed_brochure_villa_13.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='58451969-35c1-5aaa-9ff5-cd7d9152e5c6'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '4312fbf5-202e-5341-8f0e-411a76581fee'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'PHOTO','seed_apartment_14_1.jpg','/api/files/properties/photos/seed_apartment_14_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='4312fbf5-202e-5341-8f0e-411a76581fee'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'cd9e6a6b-8eb6-57c0-badc-a17607b6e7f8'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'PHOTO','seed_apartment_14_2.jpg','/api/files/properties/photos/seed_apartment_14_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='cd9e6a6b-8eb6-57c0-badc-a17607b6e7f8'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'e9b1e7bd-d32f-577f-abdc-695f5b095885'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'PHOTO','seed_apartment_14_3.jpg','/api/files/properties/photos/seed_apartment_14_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='e9b1e7bd-d32f-577f-abdc-695f5b095885'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'e39b0180-233a-5bf9-8254-df3e39efb56d'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'DOCUMENT','seed_plan_apartment_14.png','/api/files/properties/documents/seed_plan_apartment_14.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='e39b0180-233a-5bf9-8254-df3e39efb56d'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2c5c8f93-71f0-5980-a381-6446f99482b7'::uuid,'6b5efdd3-23dc-57c9-aea2-182fa12f433d'::uuid,'DOCUMENT','seed_brochure_apartment_14.pdf','/api/files/properties/documents/seed_brochure_apartment_14.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2c5c8f93-71f0-5980-a381-6446f99482b7'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '7b289dd0-83b7-50db-a163-360664ad1512'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'PHOTO','seed_apartment_15_1.jpg','/api/files/properties/photos/seed_apartment_15_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='7b289dd0-83b7-50db-a163-360664ad1512'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'afeec3e0-24b8-5156-a113-18061abc5103'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'PHOTO','seed_apartment_15_2.jpg','/api/files/properties/photos/seed_apartment_15_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='afeec3e0-24b8-5156-a113-18061abc5103'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '99958f00-7431-5cc2-94dc-6c900524fe23'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'PHOTO','seed_apartment_15_3.jpg','/api/files/properties/photos/seed_apartment_15_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='99958f00-7431-5cc2-94dc-6c900524fe23'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'e1a05c65-f09a-5bde-83f9-f0d30507412e'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'DOCUMENT','seed_plan_apartment_15.png','/api/files/properties/documents/seed_plan_apartment_15.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='e1a05c65-f09a-5bde-83f9-f0d30507412e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '3b913f23-82cf-5bad-b503-7ae15f6fafd4'::uuid,'d2beaf28-ab0c-57f4-acc5-9c3622c09e21'::uuid,'DOCUMENT','seed_brochure_apartment_15.pdf','/api/files/properties/documents/seed_brochure_apartment_15.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='3b913f23-82cf-5bad-b503-7ae15f6fafd4'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'd7494401-f734-5b39-ba06-d9c087fdffbc'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'PHOTO','seed_apartment_16_1.jpg','/api/files/properties/photos/seed_apartment_16_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='d7494401-f734-5b39-ba06-d9c087fdffbc'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'aaca7703-05fc-52c5-8eaf-cc9fbc16a60c'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'PHOTO','seed_apartment_16_2.jpg','/api/files/properties/photos/seed_apartment_16_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='aaca7703-05fc-52c5-8eaf-cc9fbc16a60c'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'e73d382e-a16c-537a-8c1b-7aab9e763c32'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'PHOTO','seed_apartment_16_3.jpg','/api/files/properties/photos/seed_apartment_16_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='e73d382e-a16c-537a-8c1b-7aab9e763c32'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '27aaf365-9533-56d6-83b6-4c519dbc6daf'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'DOCUMENT','seed_plan_apartment_16.png','/api/files/properties/documents/seed_plan_apartment_16.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='27aaf365-9533-56d6-83b6-4c519dbc6daf'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '8c385986-334e-5668-a21f-8536101aac6e'::uuid,'5545361e-ece5-56ab-ab90-0ae23794a472'::uuid,'DOCUMENT','seed_brochure_apartment_16.pdf','/api/files/properties/documents/seed_brochure_apartment_16.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='8c385986-334e-5668-a21f-8536101aac6e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '0631d119-aa40-5284-96f1-e03e50861db2'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'PHOTO','seed_apartment_17_1.jpg','/api/files/properties/photos/seed_apartment_17_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='0631d119-aa40-5284-96f1-e03e50861db2'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'c95e65de-f6a0-5900-8ee9-af44600b33f6'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'PHOTO','seed_apartment_17_2.jpg','/api/files/properties/photos/seed_apartment_17_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='c95e65de-f6a0-5900-8ee9-af44600b33f6'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '0c7b8a12-e020-57f3-a1f2-cd35447d1f84'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'PHOTO','seed_apartment_17_3.jpg','/api/files/properties/photos/seed_apartment_17_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='0c7b8a12-e020-57f3-a1f2-cd35447d1f84'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9a1d30c3-8d38-5da9-b131-dfb5bc7f994a'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'DOCUMENT','seed_plan_apartment_17.png','/api/files/properties/documents/seed_plan_apartment_17.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9a1d30c3-8d38-5da9-b131-dfb5bc7f994a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'c1478daf-6134-5f0f-937e-f915f50bef42'::uuid,'930aef3f-4d0b-58bd-a456-c155c8974d40'::uuid,'DOCUMENT','seed_brochure_apartment_17.pdf','/api/files/properties/documents/seed_brochure_apartment_17.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='c1478daf-6134-5f0f-937e-f915f50bef42'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '0f969982-5e77-584f-bb4a-4b3c1568468e'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'PHOTO','seed_apartment_18_1.jpg','/api/files/properties/photos/seed_apartment_18_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='0f969982-5e77-584f-bb4a-4b3c1568468e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'b4581365-2411-593c-8532-3b9aafb9e5d3'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'PHOTO','seed_apartment_18_2.jpg','/api/files/properties/photos/seed_apartment_18_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='b4581365-2411-593c-8532-3b9aafb9e5d3'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '44cc40ab-6209-5126-bada-d5db49912058'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'PHOTO','seed_apartment_18_3.jpg','/api/files/properties/photos/seed_apartment_18_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='44cc40ab-6209-5126-bada-d5db49912058'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '3157b353-49dc-577e-9d2c-f29118d7bd3f'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'DOCUMENT','seed_plan_apartment_18.png','/api/files/properties/documents/seed_plan_apartment_18.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='3157b353-49dc-577e-9d2c-f29118d7bd3f'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'fa13d3aa-eb2e-508c-b4da-2109eca35f60'::uuid,'b5bd411c-92db-5b5a-b553-24a4cd8508eb'::uuid,'DOCUMENT','seed_brochure_apartment_18.pdf','/api/files/properties/documents/seed_brochure_apartment_18.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='fa13d3aa-eb2e-508c-b4da-2109eca35f60'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '8ee65f05-08e9-505c-8657-998757363fcf'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'PHOTO','seed_building_19_1.jpg','/api/files/properties/photos/seed_building_19_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='8ee65f05-08e9-505c-8657-998757363fcf'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6b0a8d25-4bde-5e51-807b-b337e7b148dd'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'PHOTO','seed_building_19_2.jpg','/api/files/properties/photos/seed_building_19_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6b0a8d25-4bde-5e51-807b-b337e7b148dd'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'fecf4a4f-006f-5050-b3eb-cbd236b4d2d1'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'PHOTO','seed_building_19_3.jpg','/api/files/properties/photos/seed_building_19_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='fecf4a4f-006f-5050-b3eb-cbd236b4d2d1'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9683143a-541b-5f5d-9c17-aa36c09964be'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'DOCUMENT','seed_plan_building_19.png','/api/files/properties/documents/seed_plan_building_19.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9683143a-541b-5f5d-9c17-aa36c09964be'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '380490d5-cc46-58c3-a899-816a219ecbf7'::uuid,'579b6a2e-1d3e-51b2-ad46-47a51954e662'::uuid,'DOCUMENT','seed_brochure_building_19.pdf','/api/files/properties/documents/seed_brochure_building_19.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='380490d5-cc46-58c3-a899-816a219ecbf7'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'bee8dcd8-5c6f-53e4-a92e-56726378b066'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'PHOTO','seed_building_20_1.jpg','/api/files/properties/photos/seed_building_20_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='bee8dcd8-5c6f-53e4-a92e-56726378b066'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '7cf42d5e-57fd-5363-9fd3-a7f0af91e224'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'PHOTO','seed_building_20_2.jpg','/api/files/properties/photos/seed_building_20_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='7cf42d5e-57fd-5363-9fd3-a7f0af91e224'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6867bf03-dc3b-5d54-a932-827d0822e353'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'PHOTO','seed_building_20_3.jpg','/api/files/properties/photos/seed_building_20_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6867bf03-dc3b-5d54-a932-827d0822e353'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6494bb78-2a56-54a4-9a76-1751268f002e'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'DOCUMENT','seed_plan_building_20.png','/api/files/properties/documents/seed_plan_building_20.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6494bb78-2a56-54a4-9a76-1751268f002e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '702a9ed2-e11b-5c74-80a2-23d2dbeb4e22'::uuid,'59346294-480a-519e-a14f-83ca33fa3e22'::uuid,'DOCUMENT','seed_brochure_building_20.pdf','/api/files/properties/documents/seed_brochure_building_20.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='702a9ed2-e11b-5c74-80a2-23d2dbeb4e22'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '84f2591f-10cf-5e52-9079-9b8fd0d9ca68'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'PHOTO','seed_building_21_1.jpg','/api/files/properties/photos/seed_building_21_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='84f2591f-10cf-5e52-9079-9b8fd0d9ca68'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f9ab35f0-b314-55c9-9ecb-b03f78ae111b'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'PHOTO','seed_building_21_2.jpg','/api/files/properties/photos/seed_building_21_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f9ab35f0-b314-55c9-9ecb-b03f78ae111b'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '7599c0eb-e6c7-51b8-842a-8486a4126867'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'PHOTO','seed_building_21_3.jpg','/api/files/properties/photos/seed_building_21_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='7599c0eb-e6c7-51b8-842a-8486a4126867'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'a295f42b-a7a4-5944-b519-ec9795479876'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'DOCUMENT','seed_plan_building_21.png','/api/files/properties/documents/seed_plan_building_21.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='a295f42b-a7a4-5944-b519-ec9795479876'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ebf380e2-a238-5935-847f-c6655b125e4b'::uuid,'fe22b571-021e-5cb7-8b35-c4f889e27d1d'::uuid,'DOCUMENT','seed_brochure_building_21.pdf','/api/files/properties/documents/seed_brochure_building_21.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ebf380e2-a238-5935-847f-c6655b125e4b'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '88cb99ba-e492-5162-bb8e-64014e7a6529'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'PHOTO','seed_building_22_1.jpg','/api/files/properties/photos/seed_building_22_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='88cb99ba-e492-5162-bb8e-64014e7a6529'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'b0c5c26c-157e-57c5-b551-b36a490bb6f3'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'PHOTO','seed_building_22_2.jpg','/api/files/properties/photos/seed_building_22_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='b0c5c26c-157e-57c5-b551-b36a490bb6f3'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f61089b7-c85f-5013-83d6-d4761ffaa629'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'PHOTO','seed_building_22_3.jpg','/api/files/properties/photos/seed_building_22_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f61089b7-c85f-5013-83d6-d4761ffaa629'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '55d1e839-53b1-586a-86db-ded268d91303'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'DOCUMENT','seed_plan_building_22.png','/api/files/properties/documents/seed_plan_building_22.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='55d1e839-53b1-586a-86db-ded268d91303'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '1c633ab3-f5ce-5bd8-9848-4e9f580a11e8'::uuid,'317502af-a00f-51ba-8db4-2b7ed831bf7a'::uuid,'DOCUMENT','seed_brochure_building_22.pdf','/api/files/properties/documents/seed_brochure_building_22.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='1c633ab3-f5ce-5bd8-9848-4e9f580a11e8'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9771fc80-9feb-5427-ae39-0e264fa775e4'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'PHOTO','seed_building_23_1.jpg','/api/files/properties/photos/seed_building_23_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9771fc80-9feb-5427-ae39-0e264fa775e4'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'fe858ba9-8f8d-5fe0-945d-846dad3e3d02'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'PHOTO','seed_building_23_2.jpg','/api/files/properties/photos/seed_building_23_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='fe858ba9-8f8d-5fe0-945d-846dad3e3d02'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9714f1bc-c8ea-5225-a02a-e0cf42215855'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'PHOTO','seed_building_23_3.jpg','/api/files/properties/photos/seed_building_23_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9714f1bc-c8ea-5225-a02a-e0cf42215855'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2d56e9c7-6fb5-5e9c-b7a8-4448d7b13803'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'DOCUMENT','seed_plan_building_23.png','/api/files/properties/documents/seed_plan_building_23.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2d56e9c7-6fb5-5e9c-b7a8-4448d7b13803'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6dd7af68-8cf5-54cf-9dba-423f1ed7e028'::uuid,'f07254f1-ba52-5248-ad04-aef7b5d039ba'::uuid,'DOCUMENT','seed_brochure_building_23.pdf','/api/files/properties/documents/seed_brochure_building_23.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6dd7af68-8cf5-54cf-9dba-423f1ed7e028'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '1c87a0e0-fe68-5124-96bd-60621b7684e1'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'PHOTO','seed_office_24_1.jpg','/api/files/properties/photos/seed_office_24_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='1c87a0e0-fe68-5124-96bd-60621b7684e1'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '6cfeccdb-9dc0-5da2-9716-e8dc03fa919a'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'PHOTO','seed_office_24_2.jpg','/api/files/properties/photos/seed_office_24_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='6cfeccdb-9dc0-5da2-9716-e8dc03fa919a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'e6b938e4-9f03-5ed6-954c-e615b4f2855c'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'PHOTO','seed_office_24_3.jpg','/api/files/properties/photos/seed_office_24_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='e6b938e4-9f03-5ed6-954c-e615b4f2855c'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '7e5df118-a500-5dc7-9343-26c7e91be1f4'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'DOCUMENT','seed_plan_office_24.png','/api/files/properties/documents/seed_plan_office_24.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='7e5df118-a500-5dc7-9343-26c7e91be1f4'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '93e31446-08db-5c23-a1ca-84e7fc427f56'::uuid,'97092a6f-2aad-5ed0-bfe4-739050ba89b6'::uuid,'DOCUMENT','seed_brochure_office_24.pdf','/api/files/properties/documents/seed_brochure_office_24.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='93e31446-08db-5c23-a1ca-84e7fc427f56'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '1cbdafb9-dec6-5410-92d8-ffa40694b351'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'PHOTO','seed_office_25_1.jpg','/api/files/properties/photos/seed_office_25_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='1cbdafb9-dec6-5410-92d8-ffa40694b351'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '859dec20-375d-50ea-9b80-af26f43b41d3'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'PHOTO','seed_office_25_2.jpg','/api/files/properties/photos/seed_office_25_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='859dec20-375d-50ea-9b80-af26f43b41d3'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ba1c888b-d7bb-510e-a01f-904d364e9883'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'PHOTO','seed_office_25_3.jpg','/api/files/properties/photos/seed_office_25_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ba1c888b-d7bb-510e-a01f-904d364e9883'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ad7e33fa-18d2-5d21-9992-06e6a00ec2ce'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'DOCUMENT','seed_plan_office_25.png','/api/files/properties/documents/seed_plan_office_25.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ad7e33fa-18d2-5d21-9992-06e6a00ec2ce'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '8a50111c-473a-5e31-8028-d1fd8e61d46b'::uuid,'975d1bfb-5804-51c6-8eb4-7434339970a8'::uuid,'DOCUMENT','seed_brochure_office_25.pdf','/api/files/properties/documents/seed_brochure_office_25.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='8a50111c-473a-5e31-8028-d1fd8e61d46b'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '38fd9e98-ba1a-5cf4-9b26-d0b6cd133595'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'PHOTO','seed_office_26_1.jpg','/api/files/properties/photos/seed_office_26_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='38fd9e98-ba1a-5cf4-9b26-d0b6cd133595'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '593850ec-05b7-5fae-84db-26f93c533fe2'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'PHOTO','seed_office_26_2.jpg','/api/files/properties/photos/seed_office_26_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='593850ec-05b7-5fae-84db-26f93c533fe2'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '213cd988-71d7-5dc3-b7da-e5629da5761a'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'PHOTO','seed_office_26_3.jpg','/api/files/properties/photos/seed_office_26_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='213cd988-71d7-5dc3-b7da-e5629da5761a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '243fa32d-8668-5c99-840d-6b92c644013a'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'DOCUMENT','seed_plan_office_26.png','/api/files/properties/documents/seed_plan_office_26.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='243fa32d-8668-5c99-840d-6b92c644013a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '9d7d48f1-56d5-57e7-afdf-4f12339c3f8e'::uuid,'6c94a29d-0452-5c0e-bf08-ac9b1756543c'::uuid,'DOCUMENT','seed_brochure_office_26.pdf','/api/files/properties/documents/seed_brochure_office_26.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='9d7d48f1-56d5-57e7-afdf-4f12339c3f8e'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '33ab9c2b-0cdb-56db-894f-290edaa780fe'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'PHOTO','seed_office_27_1.jpg','/api/files/properties/photos/seed_office_27_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='33ab9c2b-0cdb-56db-894f-290edaa780fe'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '357c834a-3976-508d-9817-088c48868666'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'PHOTO','seed_office_27_2.jpg','/api/files/properties/photos/seed_office_27_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='357c834a-3976-508d-9817-088c48868666'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '89dfe2b5-a78c-5dfc-836c-e59649ac435b'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'PHOTO','seed_office_27_3.jpg','/api/files/properties/photos/seed_office_27_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='89dfe2b5-a78c-5dfc-836c-e59649ac435b'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '90fd175b-2857-5152-ac54-d07dccfbb731'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'DOCUMENT','seed_plan_office_27.png','/api/files/properties/documents/seed_plan_office_27.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='90fd175b-2857-5152-ac54-d07dccfbb731'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'ee16a9e4-eb41-576d-8935-754061eef5c7'::uuid,'df5d2723-f9bf-5b42-961f-bc5fbb4100e3'::uuid,'DOCUMENT','seed_brochure_office_27.pdf','/api/files/properties/documents/seed_brochure_office_27.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='ee16a9e4-eb41-576d-8935-754061eef5c7'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '1ce58ef9-f1e3-52a5-ba0c-f9073068a6d0'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'PHOTO','seed_commercial_space_28_1.jpg','/api/files/properties/photos/seed_commercial_space_28_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='1ce58ef9-f1e3-52a5-ba0c-f9073068a6d0'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '4f3d02f9-46fc-5fe3-95c6-fcebe9e5c7ed'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'PHOTO','seed_commercial_space_28_2.jpg','/api/files/properties/photos/seed_commercial_space_28_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='4f3d02f9-46fc-5fe3-95c6-fcebe9e5c7ed'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'f19109da-3721-5e04-b89c-708b63e87d48'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'PHOTO','seed_commercial_space_28_3.jpg','/api/files/properties/photos/seed_commercial_space_28_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='f19109da-3721-5e04-b89c-708b63e87d48'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '3bbd4567-9192-55e3-82ef-d9d781a1d0b2'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'DOCUMENT','seed_plan_commercial_space_28.png','/api/files/properties/documents/seed_plan_commercial_space_28.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='3bbd4567-9192-55e3-82ef-d9d781a1d0b2'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'a115e632-5a70-56d5-91f9-a76b98b426ee'::uuid,'01ef6f79-5643-50d2-b4af-e041eb8f1c2c'::uuid,'DOCUMENT','seed_brochure_commercial_space_28.pdf','/api/files/properties/documents/seed_brochure_commercial_space_28.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='a115e632-5a70-56d5-91f9-a76b98b426ee'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2b72a6e9-60ce-5837-86f6-155ca3c94077'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'PHOTO','seed_commercial_space_29_1.jpg','/api/files/properties/photos/seed_commercial_space_29_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2b72a6e9-60ce-5837-86f6-155ca3c94077'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '3cae8522-145e-58b2-bf68-98c60c9cd554'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'PHOTO','seed_commercial_space_29_2.jpg','/api/files/properties/photos/seed_commercial_space_29_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='3cae8522-145e-58b2-bf68-98c60c9cd554'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'd5e99f19-50ee-5dd1-99f5-d22633d3311a'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'PHOTO','seed_commercial_space_29_3.jpg','/api/files/properties/photos/seed_commercial_space_29_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='d5e99f19-50ee-5dd1-99f5-d22633d3311a'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '66eb1db0-c1f5-56b1-b265-fbe48a8f7245'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'DOCUMENT','seed_plan_commercial_space_29.png','/api/files/properties/documents/seed_plan_commercial_space_29.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='66eb1db0-c1f5-56b1-b265-fbe48a8f7245'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '4cbd6c78-76e7-5654-ba63-db5049af2373'::uuid,'ad4dea21-51d0-58ad-b20c-5b1b654b3a0d'::uuid,'DOCUMENT','seed_brochure_commercial_space_29.pdf','/api/files/properties/documents/seed_brochure_commercial_space_29.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='4cbd6c78-76e7-5654-ba63-db5049af2373'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '41e54717-0176-5213-abb9-624c2c534fce'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'PHOTO','seed_commercial_space_30_1.jpg','/api/files/properties/photos/seed_commercial_space_30_1.jpg','image/jpeg',0,'Photo du bien',true,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='41e54717-0176-5213-abb9-624c2c534fce'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '2a01aea5-be65-5347-89a4-02bd868bacd8'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'PHOTO','seed_commercial_space_30_2.jpg','/api/files/properties/photos/seed_commercial_space_30_2.jpg','image/jpeg',0,'Photo du bien',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='2a01aea5-be65-5347-89a4-02bd868bacd8'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '8a663627-048b-5ece-a0a6-fbc254578d16'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'PHOTO','seed_commercial_space_30_3.jpg','/api/files/properties/photos/seed_commercial_space_30_3.jpg','image/jpeg',0,'Photo du bien',false,2
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='8a663627-048b-5ece-a0a6-fbc254578d16'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT 'b5d9d351-5d19-58f7-ab9f-0c62a49d28f8'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'DOCUMENT','seed_plan_commercial_space_30.png','/api/files/properties/documents/seed_plan_commercial_space_30.png','image/png',0,'Plan de masse',false,0
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='b5d9d351-5d19-58f7-ab9f-0c62a49d28f8'::uuid);

INSERT INTO property_media(id,property_id,media_type,file_name,file_url,file_mime,file_size,category,is_primary,sort_order)
SELECT '28bad149-acf7-532a-8d4b-924f78687ad9'::uuid,'d3aae8a2-41e9-5c24-9e15-855eadf5118c'::uuid,'DOCUMENT','seed_brochure_commercial_space_30.pdf','/api/files/properties/documents/seed_brochure_commercial_space_30.pdf','application/pdf',0,'Brochure',false,1
WHERE NOT EXISTS (SELECT 1 FROM property_media WHERE id='28bad149-acf7-532a-8d4b-924f78687ad9'::uuid);
