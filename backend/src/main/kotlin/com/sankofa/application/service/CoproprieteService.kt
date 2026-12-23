package com.sankofa.application.service

import com.sankofa.application.dto.request.*
import com.sankofa.application.dto.response.*
import com.sankofa.domain.dao.*
import com.sankofa.domain.entity.*
import com.sankofa.domain.enums.*
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.NotFoundException
import java.math.BigDecimal
import java.time.LocalDateTime
import java.util.UUID

@ApplicationScoped
class CoproprieteService(
    private val coproprieteDao: CoproprieteDao,
    private val coproprietaireDao: CoproprietaireDao,
    private val lotDao: CoproprieteLotDao,
    private val chargeDao: CoproprieteChargeDao,
    private val fundCallDao: CoproprieteFundCallDao,
    private val fundLineDao: CoproprieteFundCallLineDao,
    private val paymentDao: CoproprietePaymentDao,
    private val propertyDao: PropertyDao,
    private val auditService: AuditService
) {
    fun listCoproprietes(): List<CoproprieteResponse> = coproprieteDao.listActive().map { toResponse(it) }

    fun listOwners(): List<CoproprietaireResponse> = coproprietaireDao.listAll().map { toOwnerResponse(it) }

    fun listLots(coproprieteId: UUID?): List<CoproprieteLotResponse> =
        (coproprieteId?.let { lotDao.findByCopropriete(it) } ?: lotDao.listAll()).map { toLotResponse(it) }

    fun listCharges(coproprieteId: UUID?): List<CoproprieteChargeResponse> =
        (coproprieteId?.let { chargeDao.findByCopropriete(it) } ?: chargeDao.listAll()).map { toChargeResponse(it) }

    fun listFundCalls(coproprieteId: UUID?): List<CoproFundCallResponse> =
        (coproprieteId?.let { fundCallDao.findByCopropriete(it) } ?: fundCallDao.listAll()).map { toFundCallResponse(it, withLines = true) }

    fun listPayments(): List<CoproPaymentResponse> = paymentDao.adminList().map { toPaymentResponse(it, clientView = false) }

    fun ownerDashboard(email: String): CoproDashboardResponse {
        val lots = lotDao.findByOwnerEmail(email).map { toLotResponse(it) }
        val lines = fundLineDao.findByOwnerEmail(email).map { toLineResponse(it) }
        val payments = paymentDao.findByOwnerEmail(email).map { toPaymentResponse(it, clientView = true) }
        val totalDue = lines.fold(BigDecimal.ZERO) { acc, line -> acc.add(line.amount) }
        val totalPaid = lines.fold(BigDecimal.ZERO) { acc, line -> acc.add(line.paidAmount) }
        val totalRemaining = lines.fold(BigDecimal.ZERO) { acc, line -> acc.add(line.remainingAmount) }
        return CoproDashboardResponse(lots, lines, payments, totalDue, totalPaid, totalRemaining)
    }

    @Transactional
    fun createCopropriete(request: CoproprieteCreateRequest): CoproprieteResponse {
        val source = request.sourcePropertyId?.let { propertyDao.findById(it) ?: throw NotFoundException("Bien source introuvable") }
        val entity = Copropriete().apply {
            reference = "COP-${System.currentTimeMillis()}"
            name = request.name
            description = request.description
            address = request.address ?: source?.address
            city = request.city ?: source?.city
            commune = request.commune ?: source?.district
            sourceProperty = source
            syndicName = request.syndicName ?: "SANKOFA AFRIK"
            bankAccountLabel = request.bankAccountLabel
            bankAccountNumber = request.bankAccountNumber
            managementFee = request.managementFee
            status = CoproprieteStatus.ACTIVE
        }
        coproprieteDao.persist(entity)
        auditService.log("ADMIN", null, "COPROPRIETE_CREATED", "COPROPRIETE", entity.id, "Copropriete ${entity.reference} creee")
        return toResponse(entity)
    }

    @Transactional
    fun updateCopropriete(id: UUID, request: CoproprieteCreateRequest): CoproprieteResponse {
        val entity = coproprieteDao.findById(id) ?: throw NotFoundException("Copropriété introuvable")
        entity.name = request.name
        entity.description = request.description
        request.address?.let { entity.address = it }
        request.city?.let { entity.city = it }
        request.commune?.let { entity.commune = it }
        request.syndicName?.let { entity.syndicName = it }
        request.bankAccountLabel?.let { entity.bankAccountLabel = it }
        request.bankAccountNumber?.let { entity.bankAccountNumber = it }
        entity.managementFee = request.managementFee
        auditService.log("ADMIN", null, "COPROPRIETE_UPDATED", "COPROPRIETE", entity.id, "Copropriete ${entity.reference} modifiee")
        return toResponse(entity)
    }

    @Transactional
    fun archiveCopropriete(id: UUID): CoproprieteResponse {
        val entity = coproprieteDao.findById(id) ?: throw NotFoundException("Copropriété introuvable")
        entity.status = CoproprieteStatus.ARCHIVED
        auditService.log("ADMIN", null, "COPROPRIETE_ARCHIVED", "COPROPRIETE", entity.id, "Copropriete ${entity.reference} archivee")
        return toResponse(entity)
    }

    @Transactional
    fun createOwner(request: CoproprietaireCreateRequest): CoproprietaireResponse {
        val owner = Coproprietaire().apply {
            fullName = request.fullName
            email = request.email
            phone = request.phone
            address = request.address
            idDocumentUrl = request.idDocumentUrl
            status = CoproprietaireStatus.ACTIVE
        }
        coproprietaireDao.persist(owner)
        auditService.log("ADMIN", null, "COPRO_OWNER_CREATED", "COPROPRIETAIRE", owner.id, "Coproprietaire ${owner.fullName}")
        return toOwnerResponse(owner)
    }

    @Transactional
    fun createLot(request: CoproprieteLotCreateRequest): CoproprieteLotResponse {
        val copro = coproprieteDao.findById(request.coproprieteId) ?: throw NotFoundException("Copropriete introuvable")
        val owner = request.ownerId?.let { coproprietaireDao.findById(it) ?: throw NotFoundException("Coproprietaire introuvable") }
        val source = request.sourcePropertyId?.let { propertyDao.findById(it) ?: throw NotFoundException("Bien source introuvable") }
        val lot = CoproprieteLot().apply {
            copropriete = copro
            this.owner = owner
            sourceProperty = source
            lotReference = request.lotReference
            lotType = request.lotType
            floorLabel = request.floorLabel
            surface = request.surface ?: source?.surface
            quotePart = request.quotePart
            lotValue = if (request.lotValue > BigDecimal.ZERO) request.lotValue else (source?.price ?: BigDecimal.ZERO)
            currentValue = if (request.currentValue > BigDecimal.ZERO) request.currentValue else lotValue
            estimatedRent = request.estimatedRent
            monthlyCharge = request.monthlyCharge
            status = CoproLotStatus.OCCUPE
        }
        lotDao.persist(lot)
        auditService.log("ADMIN", null, "COPRO_LOT_CREATED", "COPRO_LOT", lot.id, "Lot ${lot.lotReference} cree")
        return toLotResponse(lot)
    }

    @Transactional
    fun createCharge(request: CoproprieteChargeCreateRequest): CoproprieteChargeResponse {
        val copro = coproprieteDao.findById(request.coproprieteId) ?: throw NotFoundException("Copropriete introuvable")
        val charge = CoproprieteCharge().apply {
            copropriete = copro
            title = request.title
            description = request.description
            chargeType = request.chargeType
            frequency = request.frequency
            amount = request.amount
            dueDay = request.dueDay
            active = true
        }
        chargeDao.persist(charge)
        auditService.log("ADMIN", null, "COPRO_CHARGE_CREATED", "COPRO_CHARGE", charge.id, "Charge ${charge.title}")
        return toChargeResponse(charge)
    }

    @Transactional
    fun generateFundCall(request: GenerateFundCallRequest): CoproFundCallResponse {
        val copro = coproprieteDao.findById(request.coproprieteId) ?: throw NotFoundException("Copropriete introuvable")
        val lots = lotDao.findByCopropriete(request.coproprieteId)
        val fund = CoproprieteFundCall().apply {
            copropriete = copro
            periodLabel = request.periodLabel
            dueDate = request.dueDate
            status = CoproFundCallStatus.ISSUED
        }
        fundCallDao.persist(fund)
        var total = BigDecimal.ZERO
        lots.forEach { lot ->
            val amount = if (lot.monthlyCharge > BigDecimal.ZERO) lot.monthlyCharge else BigDecimal.ZERO
            total = total.add(amount)
            val line = CoproprieteFundCallLine().apply {
                fundCall = fund
                this.lot = lot
                owner = lot.owner
                this.amount = amount
                paidAmount = BigDecimal.ZERO
                remainingAmount = amount
                status = CoproFundCallStatus.ISSUED
            }
            fundLineDao.persist(line)
        }
        fund.totalAmount = total
        auditService.log("ADMIN", null, "COPRO_FUND_CALL_ISSUED", "COPRO_FUND_CALL", fund.id, "Appel de fonds ${fund.periodLabel}")
        return toFundCallResponse(fund, withLines = true)
    }

    @Transactional
    fun declarePayment(request: CoproPaymentDeclareRequest): CoproPaymentResponse {
        val copro = coproprieteDao.findById(request.coproprieteId) ?: throw NotFoundException("Copropriete introuvable")
        val line = request.fundCallLineId?.let { fundLineDao.findById(it) ?: throw NotFoundException("Ligne appel de fonds introuvable") }
        val lot = request.lotId?.let { lotDao.findById(it) ?: throw NotFoundException("Lot introuvable") } ?: line?.lot
        val owner = request.ownerId?.let { coproprietaireDao.findById(it) ?: throw NotFoundException("Coproprietaire introuvable") } ?: line?.owner ?: lot?.owner
        val payment = CoproprietePayment().apply {
            fundCallLine = line
            copropriete = copro
            this.lot = lot
            this.owner = owner
            reference = "CCH-${System.currentTimeMillis()}"
            amount = request.amount
            paymentMethod = request.paymentMethod
            proofUrl = request.proofUrl
            status = CoproPaymentStatus.PENDING
        }
        paymentDao.persist(payment)
        auditService.log("CLIENT", owner?.id, "COPRO_PAYMENT_DECLARED", "COPRO_PAYMENT", payment.id, "Paiement charges ${payment.reference}")
        return toPaymentResponse(payment, clientView = true)
    }

    @Transactional
    fun validatePayment(request: CoproPaymentValidateRequest): CoproPaymentResponse {
        val payment = paymentDao.findByReference(request.reference) ?: throw NotFoundException("Paiement introuvable")
        if (payment.status != CoproPaymentStatus.VALIDATED) {
            payment.status = CoproPaymentStatus.VALIDATED
            payment.validatedAt = LocalDateTime.now()
            payment.validatedBy = request.validatedBy
            val line = payment.fundCallLine
            if (line != null) {
                line.paidAmount = line.paidAmount.add(payment.amount)
                line.remainingAmount = line.amount.subtract(line.paidAmount).max(BigDecimal.ZERO)
                line.status = if (line.remainingAmount.compareTo(BigDecimal.ZERO) == 0) CoproFundCallStatus.PAID else CoproFundCallStatus.PARTIALLY_PAID
            }
            payment.copropriete.reserveFundBalance = payment.copropriete.reserveFundBalance.add(payment.amount)
            auditService.log("ADMIN", null, "COPRO_PAYMENT_VALIDATED", "COPRO_PAYMENT", payment.id, "Paiement charges valide ${payment.reference}")
        }
        return toPaymentResponse(payment, clientView = false)
    }

    private fun toResponse(c: Copropriete): CoproprieteResponse {
        val lots = lotDao.findByCopropriete(c.id!!)
        val totalCharges = lots.fold(BigDecimal.ZERO) { acc, lot -> acc.add(lot.monthlyCharge) }
        return CoproprieteResponse(c.id!!, c.reference, c.name, c.description, c.address, c.city, c.commune, c.syndicName, c.bankAccountLabel, c.bankAccountNumber, c.managementFee, c.reserveFundBalance, c.status.name, lots.size.toLong(), totalCharges)
    }

    private fun toOwnerResponse(o: Coproprietaire) = CoproprietaireResponse(o.id!!, o.fullName, o.email, o.phone, o.address, o.status.name)

    private fun toLotResponse(l: CoproprieteLot) = CoproprieteLotResponse(l.id!!, l.copropriete.id!!, l.copropriete.name, l.owner?.id, l.owner?.fullName, l.owner?.email, l.lotReference, l.lotType, l.floorLabel, l.surface, l.quotePart, l.lotValue, l.currentValue, l.estimatedRent, l.monthlyCharge, l.status.name)

    private fun toChargeResponse(c: CoproprieteCharge) = CoproprieteChargeResponse(c.id!!, c.copropriete.id!!, c.title, c.description, c.chargeType.name, c.frequency.name, c.amount, c.dueDay, c.active)

    private fun toFundCallResponse(f: CoproprieteFundCall, withLines: Boolean = false): CoproFundCallResponse = CoproFundCallResponse(f.id!!, f.copropriete.id!!, f.copropriete.name, f.periodLabel, f.dueDate, f.totalAmount, f.status.name, if (withLines) fundLineDao.findByFundCall(f.id!!).map { toLineResponse(it) } else emptyList())

    private fun toLineResponse(l: CoproprieteFundCallLine) = CoproFundCallLineResponse(l.id!!, l.lot.lotReference, l.owner?.fullName, l.owner?.email, l.amount, l.paidAmount, l.remainingAmount, l.status.name)

    private fun toPaymentResponse(p: CoproprietePayment, clientView: Boolean) = CoproPaymentResponse(p.id!!, p.reference, p.copropriete.name, p.lot?.lotReference, p.owner?.fullName, p.owner?.email, p.amount, p.paymentMethod.name, p.proofUrl, p.status.name, !clientView && p.status == CoproPaymentStatus.PENDING, p.validatedAt, p.validatedBy)
}
