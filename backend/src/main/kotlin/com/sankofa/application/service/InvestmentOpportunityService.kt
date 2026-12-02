package com.sankofa.application.service

import com.sankofa.application.dto.request.*
import jakarta.enterprise.context.ApplicationScoped
import jakarta.persistence.EntityManager
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal
import java.time.LocalDateTime
import java.util.UUID

@ApplicationScoped
class InvestmentOpportunityService(private val em: EntityManager) {
    fun listProjects(): List<Map<String, Any?>> = em.createNativeQuery("""
        select id, reference, title, description, project_type, location, city, status, target_amount, collected_amount,
               minimum_ticket, total_parts, available_parts, share_price, expected_roi, project_surface_hectares,
               work_nature, lot_reward_rule, promised_lot_count, promised_lot_surface, estimated_delivery_delay,
               guarantee_terms, contract_template, cover_image_url, property_id
        from investment_opportunities order by created_at desc
    """).resultList.map { toProject(it as Array<Any?>) }

    fun listOpenProjects(): List<Map<String, Any?>> = em.createNativeQuery("""
        select id, reference, title, description, project_type, location, city, status, target_amount, collected_amount,
               minimum_ticket, total_parts, available_parts, share_price, expected_roi, project_surface_hectares,
               work_nature, lot_reward_rule, promised_lot_count, promised_lot_surface, estimated_delivery_delay,
               guarantee_terms, contract_template, cover_image_url, property_id
        from investment_opportunities where status in ('OPEN','EN_COLLECTE','FINANCED','IN_PROGRESS') order by created_at desc
    """).resultList.map { toProject(it as Array<Any?>) }

    fun adminSubscriptions(): List<Map<String, Any?>> = em.createNativeQuery("""
        select s.id, s.reference, o.title, o.project_type, s.investor_name, s.investor_email, s.amount, s.parts_count,
               s.promised_lots, s.promised_surface, s.status, s.contract_status
        from investment_subscriptions s join investment_opportunities o on o.id=s.opportunity_id
        order by s.created_at desc
    """).resultList.map { toSubscription(it as Array<Any?>) }

    fun mySubscriptions(email: String): List<Map<String, Any?>> = em.createNativeQuery("""
        select s.id, s.reference, o.title, o.project_type, s.investor_name, s.investor_email, s.amount, s.parts_count,
               s.promised_lots, s.promised_surface, s.status, s.contract_status
        from investment_subscriptions s join investment_opportunities o on o.id=s.opportunity_id
        where lower(coalesce(s.investor_email,''))=lower(:email)
        order by s.created_at desc
    """).setParameter("email", email).resultList.map { toSubscription(it as Array<Any?>) }

    fun payments(): List<Map<String, Any?>> = em.createNativeQuery("""
        select p.id, p.reference, s.reference as subscription_reference, o.title, s.investor_name, p.amount, p.payment_method, p.proof_url, p.status, p.validated_at, p.validated_by
        from investment_payments p join investment_subscriptions s on s.id=p.subscription_id join investment_opportunities o on o.id=s.opportunity_id
        order by p.created_at desc
    """).resultList.map { r ->
        val a = r as Array<Any?>
        mapOf("id" to a[0], "reference" to a[1], "subscriptionReference" to a[2], "projectTitle" to a[3], "investorName" to a[4], "amount" to a[5], "paymentMethod" to a[6], "proofUrl" to a[7], "status" to a[8], "validatedAt" to a[9], "validatedBy" to a[10], "canValidate" to (a[8] == "PENDING"))
    }

    @Transactional
    fun ensureProjectFromProperty(propertyId: UUID): Map<String, Any?> {
        em.createNativeQuery("""
            update properties
            set operation_type='INVESTMENT',
                eligible_investissement=true,
                funding_target=coalesce(funding_target, price),
                funding_collected=coalesce(funding_collected, 0),
                share_price=coalesce(share_price, 100000),
                total_shares=coalesce(total_shares, greatest(1, round(price / coalesce(nullif(share_price,0),100000))::int)),
                available_shares=coalesce(available_shares, greatest(1, round((price - coalesce(funding_collected,0)) / coalesce(nullif(share_price,0),100000))::int)),
                updated_at=now()
            where id=:propertyId
        """).setParameter("propertyId", propertyId).executeUpdate()

        val existing = em.createNativeQuery("select id, reference from investment_opportunities where property_id=:propertyId")
            .setParameter("propertyId", propertyId).resultList.firstOrNull() as? Array<Any?>
        if (existing != null) {
            val oppId = existing[0] as UUID
            em.createNativeQuery("""
                update investment_opportunities io
                set title=p.title || ' - Projet investissement',
                    description=coalesce(p.description, io.description),
                    location=coalesce(p.address, p.district, p.city),
                    city=p.city,
                    target_amount=coalesce(p.funding_target, p.price),
                    total_parts=p.total_shares,
                    available_parts=p.available_shares,
                    share_price=p.share_price,
                    minimum_ticket=coalesce(p.share_price, io.minimum_ticket),
                    expected_roi=p.expected_roi,
                    cover_image_url=p.main_image_url,
                    updated_at=now()
                from properties p
                where io.id=:oppId and p.id=:propertyId
            """).setParameter("oppId", oppId).setParameter("propertyId", propertyId).executeUpdate()
            return mapOf("id" to oppId, "reference" to existing[1], "status" to "UPDATED_FROM_PROPERTY")
        }

        val id = UUID.randomUUID()
        val ref = "INV-PROP-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into investment_opportunities(id, reference, property_id, title, description, project_type, location, city, status,
                target_amount, collected_amount, minimum_ticket, total_parts, available_parts, share_price, expected_roi,
                contract_template, cover_image_url, created_at)
            select :id, :ref, p.id, p.title || ' - Projet investissement',
                coalesce(p.description, 'Opportunité d’investissement créée automatiquement depuis un bien éligible.'),
                'FINANCIAL_INVESTMENT', coalesce(p.address, p.district, p.city), p.city, 'OPEN',
                coalesce(p.funding_target, p.price), coalesce(p.funding_collected,0), coalesce(p.share_price,100000),
                p.total_shares, p.available_shares, p.share_price, p.expected_roi,
                'FINANCIAL_INVESTMENT_CONTRACT', p.main_image_url, now()
            from properties p where p.id=:propertyId
        """).setParameter("id", id).setParameter("ref", ref).setParameter("propertyId", propertyId).executeUpdate()
        val accountId = UUID.randomUUID()
        em.createNativeQuery("insert into investment_project_accounts(id, opportunity_id, account_reference, balance, status, created_at) values(:id,:opp,:ref,0,'ACTIVE',now())")
            .setParameter("id", accountId).setParameter("opp", id).setParameter("ref", "ACC-$ref").executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to "CREATED_FROM_PROPERTY")
    }


    @Transactional
    fun createProject(req: InvestmentProjectCreateRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        val ref = "INV-${System.currentTimeMillis()}"
        val available = req.totalParts ?: 0
        val template = when (req.projectType) {
            "FINANCIAL_INVESTMENT" -> "FINANCIAL_INVESTMENT_CONTRACT"
            "LAND_PREFINANCING" -> "LAND_PREFINANCING_CONVENTION"
            "WORK_FOR_LOTS" -> "WORK_FOR_LOTS_CONVENTION"
            else -> "INVESTMENT_CONTRACT"
        }
        em.createNativeQuery("""
            insert into investment_opportunities(id, reference, property_id, title, description, project_type, location, city, status, target_amount, collected_amount,
            minimum_ticket, total_parts, available_parts, share_price, expected_roi, project_surface_hectares, work_nature, lot_reward_rule,
            promised_lot_count, promised_lot_surface, estimated_delivery_delay, guarantee_terms, contract_template, cover_image_url, created_at)
            values(:id, :ref, :propertyId, :title, :description, :type, :location, :city, :status, :target, 0, :ticket, :totalParts, :availableParts, :sharePrice, :roi,
            :surfaceHa, :workNature, :lotRule, :lotCount, :lotSurface, :delay, :guarantee, :template, :cover, now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("propertyId", req.propertyId).setParameter("title", req.title).setParameter("description", req.description).setParameter("type", req.projectType)
            .setParameter("location", req.location).setParameter("city", req.city).setParameter("status", req.status).setParameter("target", req.targetAmount).setParameter("ticket", req.minimumTicket)
            .setParameter("totalParts", req.totalParts).setParameter("availableParts", available).setParameter("sharePrice", req.sharePrice).setParameter("roi", req.expectedRoi)
            .setParameter("surfaceHa", req.projectSurfaceHectares).setParameter("workNature", req.workNature).setParameter("lotRule", req.lotRewardRule).setParameter("lotCount", req.promisedLotCount)
            .setParameter("lotSurface", req.promisedLotSurface).setParameter("delay", req.estimatedDeliveryDelay).setParameter("guarantee", req.guaranteeTerms).setParameter("template", template).setParameter("cover", req.coverImageUrl)
            .executeUpdate()
        val accountId = UUID.randomUUID()
        em.createNativeQuery("insert into investment_project_accounts(id, opportunity_id, account_reference, balance, status, created_at) values(:id,:opp,:ref,0,'ACTIVE',now())")
            .setParameter("id", accountId).setParameter("opp", id).setParameter("ref", "ACC-$ref").executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to req.status)
    }

    @Transactional
    fun updateProject(id: UUID, req: InvestmentProjectUpdateRequest): Map<String, Any?> {
        val current = em.createNativeQuery("select id from investment_opportunities where id=:id").setParameter("id", id).resultList.firstOrNull()
            ?: throw NotFoundException("Projet d'investissement introuvable")
        req.propertyId?.let { em.createNativeQuery("update investment_opportunities set property_id=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.title?.let { em.createNativeQuery("update investment_opportunities set title=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.description?.let { em.createNativeQuery("update investment_opportunities set description=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.projectType?.let { em.createNativeQuery("update investment_opportunities set project_type=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.location?.let { em.createNativeQuery("update investment_opportunities set location=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.city?.let { em.createNativeQuery("update investment_opportunities set city=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.status?.let { em.createNativeQuery("update investment_opportunities set status=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.targetAmount?.let { em.createNativeQuery("update investment_opportunities set target_amount=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.minimumTicket?.let { em.createNativeQuery("update investment_opportunities set minimum_ticket=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.totalParts?.let { em.createNativeQuery("update investment_opportunities set total_parts=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.availableParts?.let { em.createNativeQuery("update investment_opportunities set available_parts=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.sharePrice?.let { em.createNativeQuery("update investment_opportunities set share_price=:v, minimum_ticket=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.expectedRoi?.let { em.createNativeQuery("update investment_opportunities set expected_roi=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.projectSurfaceHectares?.let { em.createNativeQuery("update investment_opportunities set project_surface_hectares=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.workNature?.let { em.createNativeQuery("update investment_opportunities set work_nature=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.lotRewardRule?.let { em.createNativeQuery("update investment_opportunities set lot_reward_rule=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.promisedLotCount?.let { em.createNativeQuery("update investment_opportunities set promised_lot_count=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.promisedLotSurface?.let { em.createNativeQuery("update investment_opportunities set promised_lot_surface=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.estimatedDeliveryDelay?.let { em.createNativeQuery("update investment_opportunities set estimated_delivery_delay=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.guaranteeTerms?.let { em.createNativeQuery("update investment_opportunities set guarantee_terms=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        req.coverImageUrl?.let { em.createNativeQuery("update investment_opportunities set cover_image_url=:v, updated_at=now() where id=:id").setParameter("v", it).setParameter("id", id).executeUpdate() }
        return mapOf("id" to id, "status" to "UPDATED")
    }

    @Transactional
    fun archiveProject(id: UUID): Map<String, Any?> {
        em.createNativeQuery("update investment_opportunities set status='ARCHIVED', updated_at=now() where id=:id").setParameter("id", id).executeUpdate()
        return mapOf("id" to id, "status" to "ARCHIVED")
    }

    @Transactional
    fun publishProject(id: UUID): Map<String, Any?> {
        em.createNativeQuery("update investment_opportunities set status='OPEN', updated_at=now() where id=:id").setParameter("id", id).executeUpdate()
        return mapOf("id" to id, "status" to "OPEN")
    }


    @Transactional
    fun subscribe(req: InvestmentSubscriptionRequest): Map<String, Any?> {
        val row = em.createNativeQuery("select project_type, share_price, promised_lot_count, promised_lot_surface from investment_opportunities where id=:id")
            .setParameter("id", req.opportunityId).singleResult as Array<Any?>
        val projectType = row[0].toString()
        val sharePrice = row[1] as? BigDecimal ?: BigDecimal.ZERO
        val defaultLots = row[2] as? BigDecimal ?: BigDecimal.ZERO
        val defaultSurface = row[3] as? BigDecimal ?: BigDecimal.ZERO
        val parts = if (projectType == "FINANCIAL_INVESTMENT" && req.partsCount == 0 && sharePrice > BigDecimal.ZERO) req.amount.divide(sharePrice).toInt() else req.partsCount
        val promisedLots = if (req.promisedLots > BigDecimal.ZERO) req.promisedLots else if (projectType != "FINANCIAL_INVESTMENT") defaultLots else BigDecimal.ZERO
        val promisedSurface = if (req.promisedSurface > BigDecimal.ZERO) req.promisedSurface else if (projectType != "FINANCIAL_INVESTMENT") defaultSurface else BigDecimal.ZERO
        val id = UUID.randomUUID()
        val ref = "SUB-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into investment_subscriptions(id, reference, opportunity_id, investor_name, investor_email, investor_phone, subscription_type, amount, parts_count, promised_lots, promised_surface, status, contract_status, created_at)
            values(:id, :ref, :opp, :name, :email, :phone, :type, :amount, :parts, :lots, :surface, 'PENDING_PAYMENT', 'PENDING_SIGNATURE', now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("opp", req.opportunityId).setParameter("name", req.investorName).setParameter("email", req.investorEmail).setParameter("phone", req.investorPhone)
            .setParameter("type", projectType).setParameter("amount", req.amount).setParameter("parts", parts).setParameter("lots", promisedLots).setParameter("surface", promisedSurface).executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to "PENDING_PAYMENT", "contractStatus" to "PENDING_SIGNATURE")
    }

    @Transactional
    fun declarePayment(req: InvestmentPaymentRequest): Map<String, Any?> {
        val id = UUID.randomUUID()
        val ref = "IPAY-${System.currentTimeMillis()}"
        em.createNativeQuery("""
            insert into investment_payments(id, reference, subscription_id, amount, payment_method, proof_url, status, created_at)
            values(:id, :ref, :sub, :amount, :method, :proof, 'PENDING', now())
        """).setParameter("id", id).setParameter("ref", ref).setParameter("sub", req.subscriptionId).setParameter("amount", req.amount).setParameter("method", req.paymentMethod).setParameter("proof", req.proofUrl).executeUpdate()
        return mapOf("id" to id, "reference" to ref, "status" to "PENDING")
    }

    @Transactional
    fun validatePayment(req: InvestmentPaymentValidateRequest): Map<String, Any?> {
        val row = em.createNativeQuery("""
            select p.id, p.subscription_id, p.amount, p.status, s.opportunity_id from investment_payments p join investment_subscriptions s on s.id=p.subscription_id where p.reference=:ref
        """).setParameter("ref", req.reference).resultList.firstOrNull() as? Array<Any?> ?: throw NotFoundException("Paiement introuvable")
        if (row[3] != "VALIDATED") {
            val paymentId = row[0] as UUID
            val subId = row[1] as UUID
            val amount = row[2] as BigDecimal
            val oppId = row[4] as UUID
            em.createNativeQuery("update investment_payments set status='VALIDATED', validated_at=:now, validated_by=:by, updated_at=now() where id=:id")
                .setParameter("now", LocalDateTime.now()).setParameter("by", req.validatedBy).setParameter("id", paymentId).executeUpdate()
            em.createNativeQuery("update investment_subscriptions set status='VALIDATED', contract_status='SIGNED', updated_at=now() where id=:id")
                .setParameter("id", subId).executeUpdate()
            em.createNativeQuery("update investment_opportunities set collected_amount=collected_amount+:amount, updated_at=now() where id=:id")
                .setParameter("amount", amount).setParameter("id", oppId).executeUpdate()
            em.createNativeQuery("update investment_project_accounts set balance=balance+:amount, updated_at=now() where opportunity_id=:id")
                .setParameter("amount", amount).setParameter("id", oppId).executeUpdate()
        }
        return mapOf("reference" to req.reference, "status" to "VALIDATED")
    }

    private fun toProject(a: Array<Any?>) = mapOf("id" to a[0], "reference" to a[1], "title" to a[2], "description" to a[3], "projectType" to a[4], "location" to a[5], "city" to a[6], "status" to a[7], "targetAmount" to a[8], "collectedAmount" to a[9], "minimumTicket" to a[10], "totalParts" to a[11], "availableParts" to a[12], "sharePrice" to a[13], "expectedRoi" to a[14], "projectSurfaceHectares" to a[15], "workNature" to a[16], "lotRewardRule" to a[17], "promisedLotCount" to a[18], "promisedLotSurface" to a[19], "estimatedDeliveryDelay" to a[20], "guaranteeTerms" to a[21], "contractTemplate" to a[22], "coverImageUrl" to a[23], "propertyId" to a.getOrNull(24))
    private fun toSubscription(a: Array<Any?>) = mapOf("id" to a[0], "reference" to a[1], "projectTitle" to a[2], "projectType" to a[3], "investorName" to a[4], "investorEmail" to a[5], "amount" to a[6], "partsCount" to a[7], "promisedLots" to a[8], "promisedSurface" to a[9], "status" to a[10], "contractStatus" to a[11])
}
