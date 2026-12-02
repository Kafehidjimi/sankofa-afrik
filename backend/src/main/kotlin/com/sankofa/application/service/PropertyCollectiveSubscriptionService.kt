package com.sankofa.application.service

import com.sankofa.application.dto.request.PropertyCollectivePaymentValidateRequest
import com.sankofa.application.dto.request.PropertyCollectiveSubscriptionRequest
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.LocalDateTime
import java.util.UUID

@ApplicationScoped
class PropertyCollectiveSubscriptionService(private val em: EntityManager) {
    fun list(email: String?): List<Map<String, Any?>> {
        val sql = StringBuilder("""
            select s.id, s.reference, p.title, p.operation_type, s.subscriber_name, s.subscriber_email,
                   s.amount, s.parts_count, s.percent_of_project, s.payment_method, s.proof_url,
                   s.status, s.payment_status, s.created_at
            from property_collective_subscriptions s
            join properties p on p.id = s.property_id
        """)
        if (!email.isNullOrBlank()) sql.append(" where lower(coalesce(s.subscriber_email,'')) = lower(:email) ")
        sql.append(" order by s.created_at desc")
        val query = em.createNativeQuery(sql.toString())
        if (!email.isNullOrBlank()) query.setParameter("email", email)
        return query.resultList.map { toRow(it as Array<Any?>) }
    }

    @Transactional
    fun subscribe(req: PropertyCollectiveSubscriptionRequest): Map<String, Any?> {
        val property = em.createNativeQuery("""
            select operation_type, price, coalesce(share_price,0), coalesce(total_shares,0), coalesce(available_shares,0),
                   coalesce(funding_target, price), coalesce(funding_collected,0)
            from properties where id=:id
        """).setParameter("id", req.propertyId).resultList.firstOrNull() as? Array<Any?>
            ?: throw NotFoundException("Bien introuvable")

        val operationType = property[0].toString()
        if (operationType == "DIRECT_PURCHASE") {
            throw BadRequestException("Ce bien est une vente directe. Utilisez le parcours Réservation / Dossier d'acquisition.")
        }

        val sharePrice = property[2] as? BigDecimal ?: BigDecimal.ZERO
        val totalShares = (property[3] as? Number)?.toInt() ?: 0
        val availableShares = (property[4] as? Number)?.toInt() ?: 0
        val target = property[5] as? BigDecimal ?: BigDecimal.ZERO
        val collected = property[6] as? BigDecimal ?: BigDecimal.ZERO
        val remaining = target.subtract(collected).max(BigDecimal.ZERO)

        val parts = when {
            req.partsCount > 0 -> req.partsCount
            sharePrice > BigDecimal.ZERO && req.amount > BigDecimal.ZERO -> req.amount.divide(sharePrice, 0, RoundingMode.DOWN).toInt()
            else -> 0
        }
        val amount = when {
            req.amount > BigDecimal.ZERO -> req.amount
            parts > 0 && sharePrice > BigDecimal.ZERO -> sharePrice.multiply(BigDecimal(parts))
            else -> BigDecimal.ZERO
        }

        if ((operationType == "COOWNERSHIP" || operationType == "INVESTMENT") && sharePrice > BigDecimal.ZERO && parts <= 0) {
            throw BadRequestException("Veuillez saisir un nombre de parts ou un montant valide.")
        }
        if (availableShares > 0 && parts > availableShares) {
            throw BadRequestException("Nombre de parts supérieur aux parts disponibles.")
        }
        if (remaining > BigDecimal.ZERO && amount > remaining) {
            throw BadRequestException("Montant supérieur au reste à collecter.")
        }

        val percent = if (target > BigDecimal.ZERO) amount.multiply(BigDecimal(100)).divide(target, 4, RoundingMode.HALF_UP) else BigDecimal.ZERO
        val id = UUID.randomUUID()
        val ref = "COL-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into property_collective_subscriptions(id, reference, property_id, subscriber_name, subscriber_email, subscriber_phone,
                operation_type, amount, parts_count, percent_of_project, payment_method, proof_url, status, payment_status, created_at)
            values(:id, :ref, :propertyId, :name, :email, :phone, :operationType, :amount, :parts, :percent, :method, :proof,
                'PENDING_ADMIN_VALIDATION', 'DECLARED', now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("propertyId", req.propertyId)
            .setParameter("name", req.subscriberName).setParameter("email", req.subscriberEmail).setParameter("phone", req.subscriberPhone)
            .setParameter("operationType", operationType).setParameter("amount", amount).setParameter("parts", parts).setParameter("percent", percent)
            .setParameter("method", req.paymentMethod).setParameter("proof", req.proofUrl).executeUpdate()

        return mapOf("id" to id, "reference" to ref, "status" to "PENDING_ADMIN_VALIDATION", "paymentStatus" to "DECLARED", "amount" to amount, "partsCount" to parts, "percentOfProject" to percent)
    }

    @Transactional
    fun validate(req: PropertyCollectivePaymentValidateRequest): Map<String, Any?> {
        val row = em.createNativeQuery("select id, property_id, amount, parts_count, payment_status from property_collective_subscriptions where reference=:ref")
            .setParameter("ref", req.reference).resultList.firstOrNull() as? Array<Any?> ?: throw NotFoundException("Souscription introuvable")
        if (row[4] != "VALIDATED") {
            val subId = row[0] as UUID
            val propertyId = row[1] as UUID
            val amount = row[2] as BigDecimal
            val parts = (row[3] as? Number)?.toInt() ?: 0
            em.createNativeQuery("""
                update property_collective_subscriptions
                set status='VALIDATED', payment_status='VALIDATED', validated_at=:now, validated_by=:by, updated_at=now()
                where id=:id
            """).setParameter("now", LocalDateTime.now()).setParameter("by", req.validatedBy).setParameter("id", subId).executeUpdate()
            em.createNativeQuery("""
                update properties
                set funding_collected = coalesce(funding_collected,0) + :amount,
                    available_shares = greatest(0, coalesce(available_shares,0) - :parts),
                    updated_at = now()
                where id=:id
            """).setParameter("amount", amount).setParameter("parts", parts).setParameter("id", propertyId).executeUpdate()
        }
        return mapOf("reference" to req.reference, "status" to "VALIDATED")
    }

    private fun toRow(a: Array<Any?>) = mapOf(
        "id" to a[0], "reference" to a[1], "propertyTitle" to a[2], "operationType" to a[3],
        "subscriberName" to a[4], "subscriberEmail" to a[5], "amount" to a[6], "partsCount" to a[7],
        "percentOfProject" to a[8], "paymentMethod" to a[9], "proofUrl" to a[10], "status" to a[11],
        "paymentStatus" to a[12], "createdAt" to a[13]
    )
}

private fun BigDecimal.max(other: BigDecimal): BigDecimal = if (this >= other) this else other
