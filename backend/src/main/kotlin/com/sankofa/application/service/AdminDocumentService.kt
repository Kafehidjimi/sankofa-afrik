package com.sankofa.application.service

import com.sankofa.application.dto.request.KycReviewRequest
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.ws.rs.BadRequestException
import java.util.UUID

/**
 * Vue d'ensemble de tous les documents de la plateforme pour l'administration :
 * pièces KYC des clients, documents des biens et documents juridiques (contrats).
 * Seules les pièces KYC se valident ou se rejettent ici ; l'identifiant est préfixé par la source.
 */
@ApplicationScoped
class AdminDocumentService(private val em: EntityManager, private val kycService: KycService) {

    @Suppress("UNCHECKED_CAST")
    private fun rows(sql: String) = em.createNativeQuery(sql).resultList as List<Array<Any?>>

    fun all(): List<Map<String, Any?>> {
        val kyc = rows("""
            select k.id, u.email, u.first_name || ' ' || u.last_name, k.document_type, k.file_name, k.file_url, k.file_size, k.mime_type, k.status, k.created_at
            from kyc_documents k join users u on u.id = k.user_id
        """).map {
            mapOf("id" to "kyc:${it[0]}", "reference" to "KYC-${it[0].toString().take(8)}", "userEmail" to it[1], "userName" to it[2],
                "documentType" to "KYC", "category" to "IDENTITY", "fileName" to it[4], "fileUrl" to it[5], "fileSize" to it[6],
                "mimeType" to it[7], "status" to (if (it[8] == "COMPLEMENT_REQUESTED") "PENDING" else it[8]), "propertyTitle" to null, "createdAt" to it[9])
        }
        val property = rows("""
            select m.id, p.title, m.category, m.file_name, m.file_url, m.file_size, m.file_mime, m.created_at
            from property_media m join properties p on p.id = m.property_id where m.media_type = 'DOCUMENT' and p.status <> 'ARCHIVED'
        """).map {
            mapOf("id" to "prop:${it[0]}", "reference" to "BIEN-${it[0].toString().take(8)}", "userEmail" to "", "userName" to "Sankofa Afrik",
                "documentType" to (it[2] ?: "PROPERTY_DOCUMENT"), "category" to "PROPERTY", "fileName" to it[3], "fileUrl" to it[4],
                "fileSize" to it[5], "mimeType" to it[6], "status" to "VALIDATED", "propertyTitle" to it[1], "createdAt" to it[7])
        }
        val legal = rows("""
            select d.id, d.reference, d.title, d.document_type, d.status, d.created_at, u.email, u.first_name || ' ' || u.last_name, p.title
            from legal_documents d
            left join property_purchases pp on pp.id = d.purchase_id
            left join users u on u.id = pp.buyer_id
            left join properties p on p.id = pp.property_id
        """).map {
            mapOf("id" to "legal:${it[0]}", "reference" to it[1], "userEmail" to (it[6] ?: ""), "userName" to it[7],
                "documentType" to (it[3] ?: "CONTRACT"), "category" to "LEGAL", "fileName" to (it[2] ?: "Contrat"),
                "fileUrl" to "/api/legal/documents/${it[0]}/pdf", "status" to (if (it[4] == "FULLY_SIGNED") "VALIDATED" else "PENDING"),
                "propertyTitle" to it[8], "createdAt" to it[5])
        }
        return (kyc + property + legal).sortedByDescending { it["createdAt"]?.toString() ?: "" }
    }

    fun review(compositeId: String, validate: Boolean, reviewerEmail: String): Map<String, Any?> {
        val (source, raw) = compositeId.split(":", limit = 2).let { if (it.size == 2) it[0] to it[1] else "" to compositeId }
        if (source != "kyc") throw BadRequestException("Seules les pièces d'identité (KYC) se valident ici. Les contrats se gèrent dans « Contrats ».")
        val id = runCatching { UUID.fromString(raw) }.getOrNull() ?: throw BadRequestException("Document inconnu")
        val request = KycReviewRequest(reviewerEmail = reviewerEmail, reason = if (validate) null else "Document rejeté par l'administration")
        if (validate) kycService.validate(id, request) else kycService.reject(id, request)
        return mapOf("id" to compositeId, "status" to if (validate) "VALIDATED" else "REJECTED")
    }
}
