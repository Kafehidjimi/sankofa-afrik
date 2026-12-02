package com.sankofa.application.service

import com.sankofa.application.dto.request.PropertyCollectionSubscriptionRequest
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import java.math.BigDecimal
import java.math.RoundingMode
import java.util.UUID

@ApplicationScoped
class PropertyCollectionService(private val em: EntityManager) {
    fun subscriptions(email: String?): List<Map<String, Any?>> {
        val sql = StringBuilder("""
            select s.id, s.reference, p.title, p.operation_type, s.user_name, s.user_email, s.amount,
                   s.parts_count, s.percent_requested, s.payment_method, s.proof_url, s.status, s.created_at
            from property_collection_subscriptions s
            join properties p on p.id=s.property_id
        """)
        if (!email.isNullOrBlank()) sql.append(" where lower(coalesce(s.user_email,''))=lower(:email) ")
        sql.append(" order by s.created_at desc")
        val q = em.createNativeQuery(sql.toString())
        if (!email.isNullOrBlank()) q.setParameter("email", email)
        return q.resultList.map { r ->
            val a = r as Array<Any?>
            mapOf(
                "id" to a[0], "reference" to a[1], "propertyTitle" to a[2], "operationType" to a[3],
                "userName" to a[4], "userEmail" to a[5], "amount" to a[6], "partsCount" to a[7],
                "percentRequested" to a[8], "paymentMethod" to a[9], "proofUrl" to a[10],
                "status" to a[11], "createdAt" to a[12]
            )
        }
    }

    @Transactional
    fun subscribe(req: PropertyCollectionSubscriptionRequest): Map<String, Any?> {
        val row = em.createNativeQuery("""
            select operation_type, coalesce(share_price,0), coalesce(total_shares,0), coalesce(available_shares,0),
                   coalesce(funding_target, price), coalesce(funding_collected,0)
            from properties where id=:id
        """).setParameter("id", req.propertyId).resultList.firstOrNull() as? Array<Any?>
            ?: throw BadRequestException("Bien introuvable")

        val op = row[0].toString()
        if (op == "DIRECT_PURCHASE") throw BadRequestException("Ce bien est une vente directe. Utilisez le dossier d'acquisition.")
        if (op == "TONTINE") throw BadRequestException("Ce bien relève du module Épargne Pierre.")

        val sharePrice = row[1] as BigDecimal
        val availableShares = (row[3] as Number).toInt()
        val target = row[4] as BigDecimal
        val amount = req.amount
        if (amount <= BigDecimal.ZERO) throw BadRequestException("Montant invalide")

        val computedParts = if (req.partsCount > 0) req.partsCount else if (sharePrice > BigDecimal.ZERO) amount.divide(sharePrice, 0, RoundingMode.DOWN).toInt() else 0
        if (availableShares > 0 && computedParts > availableShares) throw BadRequestException("Nombre de parts supérieur aux parts disponibles")

        val percent = if (req.percentRequested > BigDecimal.ZERO) req.percentRequested else if (target > BigDecimal.ZERO) amount.multiply(BigDecimal("100")).divide(target, 4, RoundingMode.HALF_UP) else BigDecimal.ZERO
        val id = UUID.randomUUID()
        val ref = "COL-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into property_collection_subscriptions(id, reference, property_id, user_name, user_email, user_phone,
                amount, parts_count, percent_requested, payment_method, proof_url, status, created_at)
            values(:id,:ref,:propertyId,:name,:email,:phone,:amount,:parts,:percent,:method,:proof,'PENDING_ADMIN_VALIDATION',now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("propertyId", req.propertyId)
            .setParameter("name", req.userName).setParameter("email", req.userEmail).setParameter("phone", req.userPhone)
            .setParameter("amount", amount).setParameter("parts", computedParts).setParameter("percent", percent)
            .setParameter("method", req.paymentMethod).setParameter("proof", req.proofUrl).executeUpdate()

        return mapOf("id" to id, "reference" to ref, "status" to "PENDING_ADMIN_VALIDATION", "amount" to amount, "partsCount" to computedParts, "percentRequested" to percent)
    }
}
