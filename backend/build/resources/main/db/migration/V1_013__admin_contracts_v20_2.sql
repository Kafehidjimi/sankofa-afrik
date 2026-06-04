-- V20.2 - Admin contracts workflow
-- Les statuts suivants sont désormais utilisés côté application :
-- GENERATED, CLIENT_SIGNED, NOTARY_SIGNED, FULLY_SIGNED.
-- Aucune modification structurelle obligatoire car legal_documents.status est déjà VARCHAR(40)
-- et les signatures sont déjà stockées par partie dans legal_signatures.

CREATE INDEX IF NOT EXISTS idx_legal_documents_type_status ON legal_documents(document_type, status);
CREATE INDEX IF NOT EXISTS idx_legal_signatures_party_status ON legal_signatures(party, status);
