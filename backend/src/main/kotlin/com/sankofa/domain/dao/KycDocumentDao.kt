package com.sankofa.domain.dao

import com.sankofa.domain.entity.KycDocument
import com.sankofa.domain.entity.KycDocumentStatus
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class KycDocumentDao : PanacheRepositoryBase<KycDocument, UUID> {
    fun findByUserId(userId: UUID): List<KycDocument> = list("user.id", userId)
        fun findByStatus(status: KycDocumentStatus): List<KycDocument> =
        list("status", status)

    fun findPending(): List<KycDocument> =
        findByStatus(KycDocumentStatus.PENDING)
}
