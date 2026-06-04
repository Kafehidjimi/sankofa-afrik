package com.sankofa.domain.dao

import com.sankofa.domain.entity.LegalDocument
import com.sankofa.domain.entity.LegalSignature
import com.sankofa.domain.entity.SignatureParty
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class LegalDocumentDao : PanacheRepositoryBase<LegalDocument, UUID> {
    fun findByPurchase(purchaseId: UUID): List<LegalDocument> = list("purchase.id = ?1 order by createdAt desc", purchaseId)
    fun findContracts(): List<LegalDocument> = list("documentType = ?1 order by createdAt desc", com.sankofa.domain.entity.LegalDocumentType.CONTRACT)
    fun findByReference(reference: String): LegalDocument? = find("reference", reference).firstResult()
}

@ApplicationScoped
class LegalSignatureDao : PanacheRepositoryBase<LegalSignature, UUID> {
    fun findByDocument(documentId: UUID): List<LegalSignature> = list("document.id = ?1 order by createdAt asc", documentId)
    fun findByDocumentAndParty(documentId: UUID, party: SignatureParty): LegalSignature? =
        find("document.id = ?1 and party = ?2", documentId, party).firstResult()
}
