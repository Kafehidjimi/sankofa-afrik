package com.sankofa.domain.dao

import com.sankofa.domain.entity.*
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class CoproprieteDao : PanacheRepositoryBase<Copropriete, UUID> {
    fun listActive() = list("status <> ?1 order by createdAt desc", com.sankofa.domain.enums.CoproprieteStatus.ARCHIVED)
}

@ApplicationScoped
class CoproprietaireDao : PanacheRepositoryBase<Coproprietaire, UUID> {
    fun findByEmail(email: String) = find("lower(email)=?1", email.lowercase()).firstResult()
}

@ApplicationScoped
class CoproprieteLotDao : PanacheRepositoryBase<CoproprieteLot, UUID> {
    fun findByCopropriete(coproprieteId: UUID) = list("copropriete.id = ?1 order by lotReference", coproprieteId)
    fun findByOwnerEmail(email: String) = list("lower(owner.email)=?1 order by createdAt desc", email.lowercase())
}

@ApplicationScoped
class CoproprieteChargeDao : PanacheRepositoryBase<CoproprieteCharge, UUID> {
    fun findByCopropriete(coproprieteId: UUID) = list("copropriete.id = ?1 order by createdAt desc", coproprieteId)
}

@ApplicationScoped
class CoproprieteFundCallDao : PanacheRepositoryBase<CoproprieteFundCall, UUID> {
    fun findByCopropriete(coproprieteId: UUID) = list("copropriete.id = ?1 order by dueDate desc", coproprieteId)
}

@ApplicationScoped
class CoproprieteFundCallLineDao : PanacheRepositoryBase<CoproprieteFundCallLine, UUID> {
    fun findByFundCall(fundCallId: UUID) = list("fundCall.id = ?1 order by lot.lotReference", fundCallId)
    fun findByOwnerEmail(email: String) = list("lower(owner.email)=?1 order by createdAt desc", email.lowercase())
}

@ApplicationScoped
class CoproprietePaymentDao : PanacheRepositoryBase<CoproprietePayment, UUID> {
    fun findByReference(reference: String) = find("reference", reference).firstResult()
    fun findByOwnerEmail(email: String) = list("lower(owner.email)=?1 order by createdAt desc", email.lowercase())
    fun adminList() = list("order by createdAt desc")
}

@ApplicationScoped
class CoproprieteDocumentDao : PanacheRepositoryBase<CoproprieteDocument, UUID> {
    fun findByCopropriete(coproprieteId: UUID) = list("copropriete.id = ?1 order by createdAt desc", coproprieteId)
}
