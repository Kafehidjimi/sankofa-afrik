package com.sankofa.application.service

import com.sankofa.application.dto.request.AssignNotaryRequest
import com.sankofa.application.dto.request.CreateNotaryAppointmentRequest
import com.sankofa.application.dto.request.NotaryCreateRequest
import com.sankofa.application.dto.request.NotaryUpdateRequest
import com.sankofa.application.dto.request.SignNotaryAssignmentRequest
import com.sankofa.application.dto.request.UpdateAssignmentStatusRequest
import com.sankofa.application.dto.request.UpdateNotaryAppointmentStatusRequest
import com.sankofa.application.dto.response.AdminNotaryDossierResponse
import com.sankofa.application.dto.response.NotaryAppointmentResponse
import com.sankofa.application.dto.response.NotaryAssignmentResponse
import com.sankofa.application.dto.response.NotaryResponse
import com.sankofa.domain.dao.NotaryAppointmentDao
import com.sankofa.domain.dao.NotaryAssignmentDao
import com.sankofa.domain.dao.NotaryDao
import com.sankofa.domain.dao.PropertyPurchaseDao
import com.sankofa.domain.dao.PaymentDao
import com.sankofa.domain.dao.RoleDao
import com.sankofa.domain.dao.UserDao
import com.sankofa.domain.entity.AcquisitionNotaryAssignment
import com.sankofa.domain.entity.Notary
import com.sankofa.domain.entity.NotaryAppointment
import com.sankofa.domain.entity.Payment
import com.sankofa.domain.entity.User
import com.sankofa.domain.enums.PurchaseStatus
import com.sankofa.domain.enums.PaymentMethod
import com.sankofa.domain.enums.PaymentStatus
import com.sankofa.domain.enums.PaymentType
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotFoundException
import java.util.UUID
import java.math.BigDecimal
import java.time.LocalDateTime

@ApplicationScoped
class NotaryService(
    private val notaryDao: NotaryDao,
    private val notaryAssignmentDao: NotaryAssignmentDao,
    private val notaryAppointmentDao: NotaryAppointmentDao,
    private val purchaseDao: PropertyPurchaseDao,
    private val paymentDao: PaymentDao,
    private val acquisitionService: AcquisitionService,
    private val userDao: UserDao,
    private val roleDao: RoleDao,
    private val hasher: com.sankofa.application.security.PasswordHasher
) {

    fun listNotaries(): List<NotaryResponse> =
        notaryDao.listAll().map { it.toResponse() }

    fun activeNotaries(): List<NotaryResponse> =
        notaryDao.activeNotaries().map { it.toResponse() }

    fun getNotary(id: UUID): NotaryResponse =
        (notaryDao.findById(id) ?: throw NotFoundException("Notaire introuvable")).toResponse()

    @Transactional
    fun createNotary(request: NotaryCreateRequest): NotaryResponse {
        val normalizedEmail = request.email.trim().lowercase()

        if (notaryDao.findByEmail(normalizedEmail) != null) {
            throw BadRequestException("Un profil notaire existe déjà avec cet email")
        }

        val user = if (request.createAccount) {
            createOrAttachNotaryUser(request, normalizedEmail)
        } else {
            userDao.findByEmail(normalizedEmail)
        }

        val notary = Notary().apply {
            this.user = user
            this.firstName = request.firstName.trim()
            this.lastName = request.lastName.trim()
            this.email = normalizedEmail
            this.phone = request.phone.trim()
            this.officeName = request.officeName.trim()
            this.licenseNumber = request.licenseNumber.trim()
            this.address = request.address?.trim()
            this.city = request.city?.trim()
            this.signatureUrl = request.signatureUrl?.trim()
        }

        notaryDao.persist(notary)
        return notary.toResponse()
    }

    @Transactional
    fun updateNotary(id: UUID, request: NotaryUpdateRequest): NotaryResponse {
        val notary = notaryDao.findById(id) ?: throw NotFoundException("Notaire introuvable")

        request.firstName?.let { notary.firstName = it.trim() }
        request.lastName?.let { notary.lastName = it.trim() }
        request.phone?.let { notary.phone = it.trim() }
        request.officeName?.let { notary.officeName = it.trim() }
        request.licenseNumber?.let { notary.licenseNumber = it.trim() }
        request.address?.let { notary.address = it.trim() }
        request.city?.let { notary.city = it.trim() }
        request.signatureUrl?.let { notary.signatureUrl = it.trim() }
        request.status?.let { notary.status = it }

        return notary.toResponse()
    }

    fun adminDossiers(): List<AdminNotaryDossierResponse> =
        purchaseDao.listAll().map { purchase ->
            val assignment = notaryAssignmentDao.findByPurchase(purchase.id!!)
            AdminNotaryDossierResponse(
                purchaseId = purchase.id!!,
                propertyId = purchase.property.id!!,
                propertyTitle = purchase.property.title,
                clientName = "${purchase.buyer.firstName} ${purchase.buyer.lastName}",
                clientEmail = purchase.buyer.email,
                totalAmount = purchase.totalAmount,
                paidAmount = purchase.paidAmount,
                purchaseStatus = purchase.status.name,
                assigned = assignment != null,
                assignmentId = assignment?.id,
                notaryName = assignment?.notary?.let { "${it.firstName} ${it.lastName}" },
                assignmentStatus = assignment?.status?.name
            )
        }

    @Transactional
    fun assignNotary(request: AssignNotaryRequest): NotaryAssignmentResponse {
        val purchase = purchaseDao.findById(request.purchaseId)
            ?: throw NotFoundException("Dossier d'achat introuvable")
        val notary = notaryDao.findById(request.notaryId)
            ?: throw NotFoundException("Notaire introuvable")

        val assignment = notaryAssignmentDao.findByPurchase(purchase.id!!)
            ?: AcquisitionNotaryAssignment().apply {
                this.purchase = purchase
            }

        assignment.notary = notary
        assignment.notes = request.notes
        notaryAssignmentDao.persist(assignment)

        purchase.status = PurchaseStatus.AFFECTE_NOTAIRE

        return assignment.toResponse()
    }

    @Transactional
    fun updateAssignmentStatus(id: UUID, request: UpdateAssignmentStatusRequest): NotaryAssignmentResponse {
        val assignment = notaryAssignmentDao.findById(id)
            ?: throw NotFoundException("Affectation introuvable")

        assignment.status = request.status
        request.notes?.let { assignment.notes = it }

        if (request.status.name == "SIGNED") {
            // V20.2 : le compte séquestre est activé uniquement après signature complète
            // du contrat par le client, le notaire et Sankofa.
            assignment.purchase.status = PurchaseStatus.PRET_SIGNATURE
        }
        if (request.status.name == "COMPLETED") {
            assignment.purchase.status = PurchaseStatus.COMPLETED
        }

        return assignment.toResponse()
    }

    @Transactional
    fun signAssignment(id: UUID, request: SignNotaryAssignmentRequest): NotaryAssignmentResponse {
        val assignment = notaryAssignmentDao.findById(id)
            ?: throw NotFoundException("Affectation introuvable")

        if (assignment.status != com.sankofa.domain.entity.NotaryAssignmentStatus.APPOINTMENT_SCHEDULED &&
            assignment.status != com.sankofa.domain.entity.NotaryAssignmentStatus.UNDER_REVIEW &&
            assignment.status != com.sankofa.domain.entity.NotaryAssignmentStatus.ASSIGNED) {
            throw BadRequestException("Ce dossier ne peut pas être signé dans son état actuel")
        }

        if (request.finalSaleAmount <= BigDecimal.ZERO) {
            throw BadRequestException("Le montant de vente final est obligatoire avant signature")
        }
        if (request.notaryFees < BigDecimal.ZERO || request.registrationFees < BigDecimal.ZERO) {
            throw BadRequestException("Les frais ne peuvent pas être négatifs")
        }

        val finalAmountDue = request.finalSaleAmount
            .add(request.notaryFees)
            .add(request.registrationFees)

        val now = LocalDateTime.now()
        val reference = assignment.contractReference ?: generateContractReference()

        assignment.status = com.sankofa.domain.entity.NotaryAssignmentStatus.SIGNED
        assignment.contractReference = reference
        assignment.contractUrl = "/api/notary/contracts/${assignment.id}/pdf"
        assignment.signedAt = now
        assignment.finalPaymentUnlocked = true
        assignment.finalSaleAmount = request.finalSaleAmount
        assignment.notaryFees = request.notaryFees
        assignment.registrationFees = request.registrationFees
        assignment.finalAmountDue = finalAmountDue
        assignment.signatureObservations = request.observations?.trim()

        assignment.purchase.totalAmount = request.finalSaleAmount
        // V20.2 : la signature notaire prépare le contrat, mais le compte séquestre
        // n’est ouvert qu’après signature Sankofa dans /admin/contracts.
        assignment.purchase.status = PurchaseStatus.PRET_SIGNATURE
        createFinalPaymentIfNeeded(assignment)

        return assignment.toResponse()
    }

    fun contractPdf(id: UUID): ByteArray {
        val assignment = notaryAssignmentDao.findById(id)
            ?: throw NotFoundException("Affectation introuvable")

        if (assignment.status != com.sankofa.domain.entity.NotaryAssignmentStatus.SIGNED &&
            assignment.status != com.sankofa.domain.entity.NotaryAssignmentStatus.COMPLETED) {
            throw BadRequestException("Le contrat n'est disponible qu'après signature")
        }

        val buyer = assignment.purchase.buyer
        val property = assignment.purchase.property
        val finalSaleAmount = assignment.finalSaleAmount ?: assignment.purchase.totalAmount
        val notaryFees = assignment.notaryFees ?: BigDecimal.ZERO
        val registrationFees = assignment.registrationFees ?: BigDecimal.ZERO
        val finalAmountDue = assignment.finalAmountDue ?: finalSaleAmount.add(notaryFees).add(registrationFees)
        val remaining = finalAmountDue.subtract(assignment.purchase.paidAmount).max(BigDecimal.ZERO)

        return minimalPdf(
            listOf(
                "SANKOFA AFRIK",
                "Plateforme immobiliere, investissement, copropriete et epargne pierre",
                "CONTRAT D'ACQUISITION IMMOBILIERE",
                "Reference contrat : ${assignment.contractReference ?: "N/A"}",
                "Date de signature : ${assignment.signedAt ?: LocalDateTime.now()}",
                "",
                "ENTRE LES SOUSSIGNES",
                "SANKOFA AFRIK, structure de mise en relation, de suivi et de securisation des operations immobilieres,",
                "ci-apres denommee SANKOFA AFRIK, d'une part,",
                "",
                "ET",
                "${buyer.firstName} ${buyer.lastName}, email ${buyer.email}, telephone ${buyer.phone},",
                "ci-apres denommee l'Acquereur, d'autre part.",
                "",
                "ARTICLE 1 - OBJET DU CONTRAT",
                "Le present contrat a pour objet l'acquisition du bien immobilier suivant :",
                "Bien : ${property.title}",
                "Reference bien : ${property.id}",
                "Localisation : ${property.city ?: "Non renseignee"}",
                "",
                "ARTICLE 2 - PRIX ET CONDITIONS FINANCIERES",
                "Prix de vente final valide par le notaire : $finalSaleAmount FCFA",
                "Montant deja verse : ${assignment.purchase.paidAmount} FCFA",
                "Frais de notaire : $notaryFees FCFA",
                "Frais d'enregistrement : $registrationFees FCFA",
                "Montant global a regler : $finalAmountDue FCFA",
                "Solde restant a payer : $remaining FCFA",
                "",
                "ARTICLE 3 - ROLE DU NOTAIRE",
                "Le notaire verifie la regularite du dossier, l'identite des parties, la conformite documentaire",
                "et la preparation des actes necessaires a la mutation ou a la formalisation de l'acquisition.",
                "Notaire : Me ${assignment.notary.firstName} ${assignment.notary.lastName}",
                "Etude : ${assignment.notary.officeName}",
                "Numero d'agrement : ${assignment.notary.licenseNumber}",
                "",
                "ARTICLE 4 - OBLIGATIONS DES PARTIES",
                "L'Acquereur s'engage a payer le solde dans les delais convenus et a fournir tout complement utile.",
                "SANKOFA AFRIK assure le suivi operationnel du dossier jusqu'a la remise des actes disponibles.",
                "",
                "ARTICLE 5 - SIGNATURE ET EFFETS",
                "La signature du present contrat debloque le paiement final dans l'espace client.",
                "Le transfert definitif reste soumis aux formalites legales, notariales et administratives applicables.",
                "",
                "ARTICLE 6 - OBSERVATIONS",
                assignment.signatureObservations ?: "Aucune observation particuliere.",
                "",
                "Fait pour servir et valoir ce que de droit.",
                "",
                "Signature Acquereur : ________________________________",
                "Signature Notaire : _________________________________",
                "Cachet SANKOFA AFRIK : ______________________________"
            )
        )
    }

    fun dossiersForNotary(email: String): List<NotaryAssignmentResponse> {
        val notary = notaryDao.findByEmail(email.trim().lowercase())
            ?: throw NotFoundException("Profil notaire introuvable")
        return notaryAssignmentDao.findByNotary(notary.id!!).map { it.toResponse() }
    }

    @Transactional
    fun createAppointment(request: CreateNotaryAppointmentRequest): NotaryAppointmentResponse {
        val assignment = notaryAssignmentDao.findById(request.assignmentId)
            ?: throw NotFoundException("Affectation introuvable")

        val appointment = NotaryAppointment().apply {
            this.assignment = assignment
            this.appointmentAt = request.appointmentAt
            this.location = request.location.trim()
            this.notes = request.notes?.trim()
        }
        notaryAppointmentDao.persist(appointment)
        assignment.status = com.sankofa.domain.entity.NotaryAssignmentStatus.APPOINTMENT_SCHEDULED
        return appointment.toResponse()
    }

    @Transactional
    fun updateAppointmentStatus(id: UUID, request: UpdateNotaryAppointmentStatusRequest): NotaryAppointmentResponse {
        val appointment = notaryAppointmentDao.findById(id)
            ?: throw NotFoundException("Rendez-vous introuvable")
        appointment.status = request.status
        return appointment.toResponse()
    }

    fun appointmentsByAssignment(assignmentId: UUID): List<NotaryAppointmentResponse> =
        notaryAppointmentDao.findByAssignment(assignmentId).map { it.toResponse() }

    private fun createFinalPaymentIfNeeded(assignment: AcquisitionNotaryAssignment) {
        val finalAmountDue = assignment.finalAmountDue ?: assignment.purchase.totalAmount
        val remaining = finalAmountDue.subtract(assignment.purchase.paidAmount)
        if (remaining <= BigDecimal.ZERO) return

        val existingFinalPayment = paymentDao.find("user.id = ?1 and paymentType = ?2 and amount = ?3 and status = ?4",
            assignment.purchase.buyer.id, PaymentType.PURCHASE, remaining, PaymentStatus.PENDING
        ).firstResult()

        if (existingFinalPayment != null) return

        val payment = Payment().apply {
            user = assignment.purchase.buyer
            paymentType = PaymentType.PURCHASE
            paymentMethod = PaymentMethod.BANK_TRANSFER
            amount = remaining
            reference = "SAF-FINAL-${assignment.purchase.id}-${System.currentTimeMillis()}"
            status = PaymentStatus.PENDING
        }
        paymentDao.persist(payment)
    }

    private fun generateContractReference(): String =
        "CNT-${LocalDateTime.now().year}-${System.currentTimeMillis()}"

    private fun minimalPdf(lines: List<String>): ByteArray {
        fun wrap(line: String, max: Int = 92): List<String> {
            if (line.length <= max) return listOf(line)
            val result = mutableListOf<String>()
            var remaining = line
            while (remaining.length > max) {
                val splitAt = remaining.substring(0, max).lastIndexOf(' ').let { if (it <= 0) max else it }
                result += remaining.substring(0, splitAt).trim()
                remaining = remaining.substring(splitAt).trim()
            }
            if (remaining.isNotBlank()) result += remaining
            return result
        }

        fun escape(value: String): String = value
            .replace("\\", "\\\\")
            .replace("(", "\\(")
            .replace(")", "\\)")

        val printableLines = lines.flatMap { line ->
            if (line.isBlank()) listOf("") else wrap(line)
        }

        val pages = printableLines.chunked(34).ifEmpty { listOf(listOf("SANKOFA AFRIK")) }

        val objects = mutableListOf<String>()
        objects += "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"

        val pageObjectNumbers = pages.indices.map { 3 + it * 2 }
        objects += "2 0 obj << /Type /Pages /Kids [${pageObjectNumbers.joinToString(" ") { "$it 0 R" }}] /Count ${pages.size} >> endobj\n"

        pages.forEachIndexed { index, pageLines ->
            val pageObj = 3 + index * 2
            val contentObj = pageObj + 1
            val content = buildString {
                append("BT\n/F1 10 Tf\n50 790 Td\n")
                pageLines.forEachIndexed { lineIndex, line ->
                    if (lineIndex > 0) append("0 -18 Td\n")
                    append("(${escape(line)}) Tj\n")
                }
                append("ET")
            }
            objects += "$pageObj 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${3 + pages.size * 2} 0 R >> >> /Contents $contentObj 0 R >> endobj\n"
            objects += "$contentObj 0 obj << /Length ${content.toByteArray().size} >> stream\n$content\nendstream endobj\n"
        }

        val fontObj = 3 + pages.size * 2
        objects += "$fontObj 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"

        val out = StringBuilder("%PDF-1.4\n")
        val offsets = mutableListOf(0)
        objects.forEach { obj ->
            offsets += out.toString().toByteArray().size
            out.append(obj)
        }
        val xrefOffset = out.toString().toByteArray().size
        out.append("xref\n0 ${objects.size + 1}\n")
        out.append("0000000000 65535 f \n")
        offsets.drop(1).forEach { out.append(String.format("%010d 00000 n \n", it)) }
        out.append("trailer << /Size ${objects.size + 1} /Root 1 0 R >>\nstartxref\n$xrefOffset\n%%EOF")
        return out.toString().toByteArray()
    }

    private fun createOrAttachNotaryUser(request: NotaryCreateRequest, normalizedEmail: String): User {
        val existing = userDao.findByEmail(normalizedEmail)
        val notaryRole = roleDao.findByName("NOTARY")
            ?: throw BadRequestException("Le rôle NOTARY est introuvable. Vérifiez la migration V1_007.")

        if (existing != null) {
            existing.roles.add(notaryRole)
            return existing
        }

        val user = User().apply {
            firstName = request.firstName.trim()
            lastName = request.lastName.trim()
            email = normalizedEmail
            phone = request.phone.trim()
            val initialPassword = request.password?.takeIf { it.length >= 8 }
                ?: throw BadRequestException("Choisissez un mot de passe d'au moins 8 caractères pour le notaire")
            passwordHash = hasher.hash(initialPassword)
            roles.add(notaryRole)
        }
        userDao.persist(user)
        return user
    }

    private fun Notary.toResponse() = NotaryResponse(
        id = id!!,
        userId = user?.id,
        firstName = firstName,
        lastName = lastName,
        fullName = "$firstName $lastName",
        email = email,
        phone = phone,
        officeName = officeName,
        licenseNumber = licenseNumber,
        address = address,
        city = city,
        signatureUrl = signatureUrl,
        status = status.name,
        createdAt = createdAt
    )

    private fun AcquisitionNotaryAssignment.toResponse() = NotaryAssignmentResponse(
        id = id!!,
        purchaseId = purchase.id!!,
        propertyId = purchase.property.id!!,
        propertyTitle = purchase.property.title,
        clientName = "${purchase.buyer.firstName} ${purchase.buyer.lastName}",
        clientEmail = purchase.buyer.email,
        clientPhone = purchase.buyer.phone,
        totalAmount = purchase.totalAmount,
        paidAmount = purchase.paidAmount,
        purchaseStatus = purchase.status.name,
        notaryId = notary.id!!,
        notaryName = "${notary.firstName} ${notary.lastName}",
        notaryEmail = notary.email,
        assignmentStatus = status.name,
        assignedAt = assignedAt,
        notes = notes,
        contractReference = contractReference,
        contractUrl = contractUrl,
        signedAt = signedAt,
        finalPaymentUnlocked = finalPaymentUnlocked,
        finalSaleAmount = finalSaleAmount,
        notaryFees = notaryFees,
        registrationFees = registrationFees,
        finalAmountDue = finalAmountDue,
        remainingAmount = (finalAmountDue ?: purchase.totalAmount).subtract(purchase.paidAmount).max(BigDecimal.ZERO),
        signatureObservations = signatureObservations
    )

    private fun NotaryAppointment.toResponse() = NotaryAppointmentResponse(
        id = id!!,
        assignmentId = assignment.id!!,
        appointmentAt = appointmentAt,
        location = location,
        notes = notes,
        status = status.name,
        clientName = "${assignment.purchase.buyer.firstName} ${assignment.purchase.buyer.lastName}",
        propertyTitle = assignment.purchase.property.title
    )
}
