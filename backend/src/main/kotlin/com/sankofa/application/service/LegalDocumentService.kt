package com.sankofa.application.service

import com.sankofa.application.dto.request.SignDocumentRequest
import com.sankofa.application.dto.response.LegalDocumentResponse
import com.sankofa.application.dto.response.LegalSignatureResponse
import com.sankofa.domain.dao.LegalDocumentDao
import com.sankofa.domain.dao.LegalSignatureDao
import com.sankofa.domain.dao.NotaryAssignmentDao
import com.sankofa.domain.dao.PropertyPurchaseDao
import com.sankofa.domain.dao.UserDao
import com.sankofa.domain.entity.LegalDocument
import com.sankofa.domain.entity.LegalDocumentStatus
import com.sankofa.domain.entity.LegalDocumentType
import com.sankofa.domain.entity.LegalSignature
import com.sankofa.domain.entity.SignatureParty
import com.sankofa.domain.entity.SignatureStatus
import com.sankofa.domain.enums.PurchaseStatus
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotFoundException
import java.awt.image.BufferedImage
import java.io.ByteArrayOutputStream
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.UUID
import java.util.zip.Deflater
import javax.imageio.ImageIO

@ApplicationScoped
class LegalDocumentService(
    private val legalDocumentDao: LegalDocumentDao,
    private val legalSignatureDao: LegalSignatureDao,
    private val assignmentDao: NotaryAssignmentDao,
    private val purchaseDao: PropertyPurchaseDao,
    private val userDao: UserDao,
    private val acquisitionService: AcquisitionService,
    private val auditService: AuditService
) {
    fun documentsByPurchase(purchaseId: UUID): List<LegalDocumentResponse> =
        legalDocumentDao.findByPurchase(purchaseId).map { it.toResponse(withSignatures = true) }

    fun getDocument(id: UUID): LegalDocumentResponse =
        (legalDocumentDao.findById(id) ?: throw NotFoundException("Document introuvable")).toResponse(withSignatures = true)

    fun contracts(): List<LegalDocumentResponse> =
        legalDocumentDao.findContracts().map { it.toResponse(withSignatures = true) }

    @Transactional
    fun generateContract(assignmentId: UUID, observations: String? = null): LegalDocumentResponse {
        val assignment = assignmentDao.findById(assignmentId) ?: throw NotFoundException("Affectation notaire introuvable")
        val allowedPurchaseStatuses = setOf(
            PurchaseStatus.DOSSIER_VALIDE,
            PurchaseStatus.PRET_SIGNATURE,
            PurchaseStatus.SIGNED,
            PurchaseStatus.SOLDE_A_ZERO,
            PurchaseStatus.COMPLETED
        )
        val recoverableSignedAssignment = assignment.status == com.sankofa.domain.entity.NotaryAssignmentStatus.SIGNED ||
            assignment.status == com.sankofa.domain.entity.NotaryAssignmentStatus.COMPLETED

        if (assignment.purchase.status !in allowedPurchaseStatuses && !recoverableSignedAssignment) {
            throw BadRequestException("Le contrat doit être généré après validation du dossier par le notaire. Statut actuel : ${assignment.purchase.status}")
        }

        val wasAlreadySigned = recoverableSignedAssignment || assignment.purchase.status == PurchaseStatus.SIGNED || assignment.purchase.status == PurchaseStatus.SOLDE_A_ZERO || assignment.purchase.status == PurchaseStatus.COMPLETED
        if (!wasAlreadySigned) {
            assignment.status = com.sankofa.domain.entity.NotaryAssignmentStatus.UNDER_REVIEW
            assignment.purchase.status = PurchaseStatus.PRET_SIGNATURE
        }
        assignment.contractReference = assignment.contractReference ?: generateReference("CNT")
        assignment.contractUrl = "/api/legal/documents/by-reference/${assignment.contractReference}/pdf"
        assignment.signatureObservations = observations?.trim() ?: assignment.signatureObservations

        val existing = legalDocumentDao.findByReference(assignment.contractReference!!)
        val document = existing ?: LegalDocument().apply {
            purchase = assignment.purchase
            this.assignment = assignment
            documentType = LegalDocumentType.CONTRACT
            title = "Contrat d'acquisition - ${assignment.purchase.dossierReference}"
            reference = assignment.contractReference!!
            fileUrl = assignment.contractUrl!!
            status = LegalDocumentStatus.GENERATED
        }
        legalDocumentDao.persist(document)
        ensureSignature(document, SignatureParty.CLIENT)
        ensureSignature(document, SignatureParty.NOTARY)
        ensureSignature(document, SignatureParty.SANKOFA)

        auditService.log("NOTARY", assignment.notary.id, "CONTRACT_GENERATED", "LEGAL_DOCUMENT", document.id, "Contrat généré pour ${assignment.purchase.dossierReference}")
        return document.toResponse(withSignatures = true)
    }

    @Transactional
    fun signDocument(documentId: UUID, request: SignDocumentRequest): LegalDocumentResponse {
        val document = legalDocumentDao.findById(documentId) ?: throw NotFoundException("Document introuvable")
        val signature = legalSignatureDao.findByDocumentAndParty(document.id!!, request.party) ?: ensureSignature(document, request.party)
        signature.status = SignatureStatus.SIGNED
        signature.signatureDataUrl = request.signatureDataUrl
        signature.signedAt = LocalDateTime.now()
        signature.ipAddress = request.ipAddress
        signature.userAgent = request.userAgent
        request.userId?.let { signature.user = userDao.findById(it) }

        refreshDocumentSignatureStatus(document)

        auditService.log(request.party.name, request.userId, "DOCUMENT_SIGNED", "LEGAL_DOCUMENT", document.id, "Signature ${request.party.name}")
        return document.toResponse(withSignatures = true)
    }

    @Transactional
    fun signForSankofa(documentId: UUID, request: SignDocumentRequest): LegalDocumentResponse {
        val sankofaRequest = request.copy(party = SignatureParty.SANKOFA)
        return signDocument(documentId, sankofaRequest)
    }

    fun contractPdf(documentId: UUID): ByteArray {
        val document = legalDocumentDao.findById(documentId) ?: throw NotFoundException("Document introuvable")
        return renderContractPdf(document)
    }

    fun contractPdfByReference(reference: String): ByteArray {
        val document = legalDocumentDao.findByReference(reference) ?: throw NotFoundException("Document introuvable")
        return renderContractPdf(document)
    }

    private fun renderContractPdf(document: LegalDocument): ByteArray {
        val purchase = document.purchase
        val assignment = document.assignment
        val buyer = purchase.buyer
        val property = purchase.property
        val notary = assignment?.notary
        val finalAmount = assignment?.finalSaleAmount ?: purchase.totalAmount
        val remaining = purchase.remainingAmount
        val signatures = legalSignatureDao.findByDocument(document.id!!)

        fun signatureStatus(party: SignatureParty): String {
            val sig = signatures.firstOrNull { it.party == party }
            return if (sig?.status == SignatureStatus.SIGNED) {
                "SIGNE LE ${sig.signedAt?.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) ?: ""}"
            } else {
                "EN ATTENTE"
            }
        }

        val buyerFullName = "${buyer.firstName} ${buyer.lastName}".trim()
        val notaryLabel = notary?.let { "Maître ${it.firstName} ${it.lastName} - ${it.officeName}" } ?: "Notaire en attente"

        val body = listOf(
            "ENTRE LES SOUSSIGNES,",
            "1/- La société SANKOFA AFRIK SARL, au capital d'UN MILLION (1.000.000) DE FRANCS CFA, dont le siège est fixé à Abidjan-Cocody, II Plateaux, immeuble Vanda, RDC appartement 01, immatriculée au Registre du Commerce et du Crédit Mobilier d'Abidjan sous le numéro CI-ABJ-03-2023-B12-07271, représentée par son gérant, ci-après désignée le RESERVANT ou SANKOFA AFRIK.",
            "D'UNE PART",
            "2/- $buyerFullName, email ${buyer.email}, téléphone ${buyer.phone}, ci-après désigné le RESERVATAIRE ou ACQUEREUR.",
            "D'AUTRE PART",
            "EXPOSE",
            "SANKOFA AFRIK exerce dans le domaine de la structuration, la réservation, l'acquisition et le suivi administratif de biens immobiliers. L'ACQUEREUR a manifesté son intérêt pour le bien ci-après désigné et a accepté les conditions financières, juridiques et opérationnelles attachées au dossier d'acquisition.",
            "Les parties ont donc décidé d'établir la présente convention afin de formaliser leurs engagements réciproques, les modalités de paiement, le rôle du notaire et les conditions d'activation du compte séquestre.",
            "CONVENTION D'ACQUISITION",
            "ARTICLE 1 : OBJET DU CONTRAT",
            "Le présent contrat a pour objet de formaliser l'acquisition du bien immobilier intitulé ${property.title}, situé à ${property.city ?: "localisation non renseignée"}, rattaché au dossier ${purchase.dossierReference} et à la référence contrat ${document.reference}.",
            "ARTICLE 2 : DESIGNATION DU BIEN",
            "Le bien objet des présentes est désigné comme suit : ${property.title}. Localisation : ${property.city ?: "non renseignée"}. Référence interne du dossier : ${purchase.dossierReference}. Toute information technique complémentaire, plan, image ou document foncier pourra être annexé au présent contrat.",
            "ARTICLE 3 : PRIX ET CONDITIONS FINANCIERES",
            "Le prix total du bien est fixé à ${money(finalAmount)}, soit ${amountToWords(finalAmount)} FRANCS CFA. Le montant déjà payé et validé est de ${money(purchase.paidAmount)}. Le solde restant dû à la date de génération du présent document est de ${money(remaining)}.",
            "ARTICLE 4 : FRAIS DE DOSSIER",
            "Les frais de dossier sont fixés à ${money(purchase.dossierFees)}. Ces frais couvrent l'ouverture, le traitement administratif et le suivi initial du dossier d'acquisition.",
            "ARTICLE 5 : FRAIS NOTARIES",
            "Les frais notariés sont fixés à ${money(purchase.notaryFees)}. Ils sont liés à l'intervention du notaire, aux vérifications juridiques et aux formalités nécessaires à la sécurisation de l'opération.",
            "ARTICLE 6 : AVANCE OBLIGATOIRE",
            "L'avance obligatoire exigée au titre du présent dossier est de ${money(purchase.advanceAmount)}. Cette avance constitue une condition préalable à la poursuite du processus d'acquisition selon les règles internes de SANKOFA AFRIK.",
            "ARTICLE 7 : PAIEMENTS ET COMPTE SEQUESTRE",
            "Les paiements validés sont rattachés exclusivement au dossier d'acquisition. Après signature complète du présent contrat par l'ACQUEREUR, le NOTAIRE et SANKOFA AFRIK, le compte séquestre du dossier est activé afin d'assurer le suivi des versements progressifs jusqu'au solde à zéro.",
            "ARTICLE 8 : MODALITES DE PAIEMENT",
            "L'ACQUEREUR peut effectuer des paiements mensuels, des versements libres, des paiements cash, des virements bancaires ou des paiements Mobile Money lorsque les interfaces techniques sont disponibles. Tout paiement manuel doit être soumis avec une preuve et validé par l'administration avant d'être imputé au compte séquestre.",
            "ARTICLE 9 : OBLIGATIONS DE L'ACQUEREUR",
            "L'ACQUEREUR s'engage à respecter les modalités de paiement, à fournir les pièces et compléments demandés, à ne produire que des informations exactes et à collaborer avec SANKOFA AFRIK et le notaire jusqu'à la finalisation du dossier.",
            "ARTICLE 10 : OBLIGATIONS DE SANKOFA AFRIK",
            "SANKOFA AFRIK assure le suivi administratif, commercial, financier et documentaire du dossier. Elle met à disposition de l'ACQUEREUR les informations nécessaires au suivi des paiements, du contrat, des signatures et des documents associés.",
            "ARTICLE 11 : ROLE DU NOTAIRE",
            "Le notaire vérifie la régularité juridique du dossier, les pièces communiquées, les paiements initiaux obligatoires et la conformité des signatures. Notaire affecté : $notaryLabel.",
            "ARTICLE 12 : TRANSFERT DE PROPRIETE",
            "Le transfert définitif de propriété ou la délivrance des actes correspondants ne peut intervenir qu'après respect des conditions contractuelles, signature complète, régularité du dossier et apurement du solde financier lorsque celui-ci est exigible.",
            "ARTICLE 13 : REGLEMENT DES DIFFERENDS ET ATTRIBUTION DE JURIDICTION",
            "En cas de différend, les parties s'engagent à rechercher prioritairement une solution amiable par médiation dans un délai raisonnable. A défaut d'accord, les juridictions compétentes d'Abidjan pourront être saisies, sous réserve des règles légales applicables.",
            "ARTICLE 14 : FRAIS ET HONORAIRES",
            "Les frais, droits, taxes, honoraires et coûts administratifs découlant du présent contrat sont supportés selon les modalités indiquées dans le dossier d'acquisition, sauf convention particulière écrite entre les parties.",
            "ARTICLE 15 : SIGNATURES ET VALIDITE",
            "Le présent contrat prend effet après signature de l'ACQUEREUR, du NOTAIRE et de SANKOFA AFRIK. Les signatures électroniques ou manuscrites intégrées au système sont horodatées et inscrites au journal d'audit.",
            "ARTICLE 16 : OBSERVATIONS",
            assignment?.signatureObservations ?: "Aucune observation particulière.",
            "Fait à Abidjan, le ${DateTimeFormatter.ofPattern("dd/MM/yyyy").format(LocalDateTime.now())}",
            "En trois (03) exemplaires.",
            "SIGNATURE CLIENT : ${signatureStatus(SignatureParty.CLIENT)}",
            "SIGNATURE NOTAIRE : ${signatureStatus(SignatureParty.NOTARY)}",
            "SIGNATURE SANKOFA : ${signatureStatus(SignatureParty.SANKOFA)}"
        )

        return brandedContractPdf(
            title = "CONVENTION D'ACQUISITION IMMOBILIERE",
            subtitle = "ENTRE LA SOCIETE « SANKOFA AFRIK » ET $buyerFullName",
            dossierReference = purchase.dossierReference,
            contractReference = document.reference,
            lines = body
        )
    }

    private fun money(value: java.math.BigDecimal?): String {
        val amount = value ?: java.math.BigDecimal.ZERO
        val formatted = String.format("%,.0f", amount).replace(',', ' ')
        return "$formatted FCFA"
    }

    private fun amountToWords(value: java.math.BigDecimal?): String {
        val n = (value ?: java.math.BigDecimal.ZERO).toLong()
        if (n == 0L) return "ZERO"
        val units = arrayOf("", "UN", "DEUX", "TROIS", "QUATRE", "CINQ", "SIX", "SEPT", "HUIT", "NEUF", "DIX", "ONZE", "DOUZE", "TREIZE", "QUATORZE", "QUINZE", "SEIZE")
        val tens = arrayOf("", "DIX", "VINGT", "TRENTE", "QUARANTE", "CINQUANTE", "SOIXANTE", "SOIXANTE", "QUATRE-VINGT", "QUATRE-VINGT")
        fun underHundred(x: Int): String = when {
            x < 17 -> units[x]
            x < 20 -> "DIX-${units[x - 10]}"
            x < 70 -> {
                val t = x / 10
                val u = x % 10
                if (u == 0) tens[t] else "${tens[t]}-${units[u]}"
            }
            x < 80 -> "SOIXANTE-${underHundred(x - 60)}"
            x == 80 -> "QUATRE-VINGTS"
            else -> "QUATRE-VINGT-${underHundred(x - 80)}"
        }
        fun underThousand(x: Int): String {
            val h = x / 100
            val r = x % 100
            val prefix = when (h) {
                0 -> ""
                1 -> "CENT"
                else -> "${units[h]} CENT"
            }
            return when {
                h == 0 -> underHundred(r)
                r == 0 -> prefix
                else -> "$prefix ${underHundred(r)}"
            }
        }
        fun group(value: Long, singular: String, plural: String): String {
            if (value == 0L) return ""
            val label = if (value > 1) plural else singular
            return if (value == 1L && singular == "MILLE") "MILLE" else "${underThousand(value.toInt())} $label"
        }
        val billions = n / 1_000_000_000
        val millions = (n / 1_000_000) % 1000
        val thousands = (n / 1000) % 1000
        val rest = n % 1000
        return listOf(
            group(billions, "MILLIARD", "MILLIARDS"),
            group(millions, "MILLION", "MILLIONS"),
            group(thousands, "MILLE", "MILLE"),
            if (rest > 0) underThousand(rest.toInt()) else ""
        ).filter { it.isNotBlank() }.joinToString(" ")
    }

    private fun refreshDocumentSignatureStatus(document: LegalDocument) {
        val signatures = legalSignatureDao.findByDocument(document.id!!)
        val clientSigned = signatures.any { it.party == SignatureParty.CLIENT && it.status == SignatureStatus.SIGNED }
        val notarySigned = signatures.any { it.party == SignatureParty.NOTARY && it.status == SignatureStatus.SIGNED }
        val sankofaSigned = signatures.any { it.party == SignatureParty.SANKOFA && it.status == SignatureStatus.SIGNED }

        document.status = when {
            clientSigned && notarySigned && sankofaSigned -> LegalDocumentStatus.FULLY_SIGNED
            clientSigned && notarySigned -> LegalDocumentStatus.NOTARY_SIGNED
            clientSigned -> LegalDocumentStatus.CLIENT_SIGNED
            else -> LegalDocumentStatus.GENERATED
        }

        if (document.status == LegalDocumentStatus.FULLY_SIGNED) {
            document.assignment?.let { assignment ->
                assignment.status = com.sankofa.domain.entity.NotaryAssignmentStatus.SIGNED
                assignment.signedAt = assignment.signedAt ?: LocalDateTime.now()
                assignment.finalPaymentUnlocked = true
                assignment.purchase.status = PurchaseStatus.SIGNED
                acquisitionService.openEscrowForPurchase(assignment.purchase.id!!)
                auditService.log("SYSTEM", null, "ESCROW_ACTIVATED_AFTER_FULL_SIGNATURE", "PROPERTY_PURCHASE", assignment.purchase.id, "Compte séquestre activé après signature complète du contrat ${document.reference}")
            }
        }
    }

    private fun ensureSignature(document: LegalDocument, party: SignatureParty): LegalSignature {
        val existing = document.id?.let { legalSignatureDao.findByDocumentAndParty(it, party) }
        if (existing != null) return existing
        val signature = LegalSignature().apply {
            this.document = document
            this.party = party
        }
        legalSignatureDao.persist(signature)
        return signature
    }

    private fun LegalDocument.toResponse(withSignatures: Boolean = false) = LegalDocumentResponse(
        id = id!!,
        purchaseId = purchase.id!!,
        assignmentId = assignment?.id,
        documentType = documentType.name,
        title = title,
        reference = reference,
        fileUrl = fileUrl,
        status = status.name,
        createdAt = createdAt,
        signatures = if (withSignatures) legalSignatureDao.findByDocument(id!!).map { it.toResponse() } else emptyList()
    )

    private fun LegalSignature.toResponse() = LegalSignatureResponse(
        id = id!!,
        party = party.name,
        status = status.name,
        signedAt = signedAt,
        ipAddress = ipAddress
    )

    private fun generateReference(prefix: String): String = "$prefix-${LocalDateTime.now().year}-${System.currentTimeMillis()}"

    private data class PdfImage(val width: Int, val height: Int, val rgbFlate: ByteArray)

    private fun loadLogo(): PdfImage? = try {
        val stream = javaClass.getResourceAsStream("/brand/logo-color.png") ?: return null
        val source = ImageIO.read(stream) ?: return null
        val image = BufferedImage(source.width, source.height, BufferedImage.TYPE_INT_RGB)
        val g = image.createGraphics()
        g.drawImage(source, 0, 0, null)
        g.dispose()
        val raw = ByteArrayOutputStream()
        for (y in 0 until image.height) {
            for (x in 0 until image.width) {
                val rgb = image.getRGB(x, y)
                raw.write((rgb shr 16) and 0xFF)
                raw.write((rgb shr 8) and 0xFF)
                raw.write(rgb and 0xFF)
            }
        }
        val deflater = Deflater(Deflater.BEST_COMPRESSION)
        deflater.setInput(raw.toByteArray())
        deflater.finish()
        val compressed = ByteArrayOutputStream()
        val buffer = ByteArray(4096)
        while (!deflater.finished()) {
            compressed.write(buffer, 0, deflater.deflate(buffer))
        }
        deflater.end()
        PdfImage(image.width, image.height, compressed.toByteArray())
    } catch (_: Exception) {
        null
    }

    private fun brandedContractPdf(
        title: String,
        subtitle: String,
        dossierReference: String,
        contractReference: String,
        lines: List<String>
    ): ByteArray {
        fun normalize(value: String): String = value
            .replace('’', '\'')
            .replace('“', '"')
            .replace('”', '"')
            .replace('œ', 'o')
            .replace('Œ', 'O')
            .replace('É', 'E')
            .replace('È', 'E')
            .replace('Ê', 'E')
            .replace('À', 'A')
            .replace('Ç', 'C')
            .replace('é', 'e')
            .replace('è', 'e')
            .replace('ê', 'e')
            .replace('à', 'a')
            .replace('ç', 'c')
            .replace('\uFFFE', ' ')
        fun escape(value: String): String = normalize(value).replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        fun wrap(text: String, max: Int): List<String> {
            val cleaned = normalize(text).replace(Regex("\\s+"), " ").trim()
            if (cleaned.isBlank()) return listOf("")
            val result = mutableListOf<String>()
            var remaining = cleaned
            while (remaining.length > max) {
                val splitAt = remaining.substring(0, max).lastIndexOf(' ').let { if (it <= 25) max else it }
                result += remaining.substring(0, splitAt).trim()
                remaining = remaining.substring(splitAt).trim()
            }
            if (remaining.isNotBlank()) result += remaining
            return result
        }
        fun isTitleLine(line: String) = line.startsWith("ARTICLE ") || line == "ENTRE LES SOUSSIGNES," || line == "EXPOSE" || line == "CONVENTION D'ACQUISITION"
        fun isSignatureMeta(line: String) = line.startsWith("SIGNATURE CLIENT") || line.startsWith("SIGNATURE NOTAIRE") || line.startsWith("SIGNATURE SANKOFA")

        val signatureMeta = lines.filter(::isSignatureMeta)
        val contentLines = lines.filterNot(::isSignatureMeta)
        val prepared = mutableListOf<Pair<String, Boolean>>()
        contentLines.forEach { line ->
            val bold = isTitleLine(line) || line == "D'UNE PART" || line == "D'AUTRE PART" || line.startsWith("Fait à") || line.startsWith("En trois")
            wrap(line, if (bold) 78 else 98).forEach { prepared += it to bold }
            if (isTitleLine(line) || line == "D'UNE PART" || line == "D'AUTRE PART") prepared += "" to false
        }
        val bodyPages = prepared.chunked(36).ifEmpty { listOf(listOf("" to false)) }
        val totalPages = 1 + bodyPages.size + 1
        val logo = loadLogo()
        val objects = mutableListOf<ByteArray>()
        fun addObject(content: String) { objects += content.toByteArray(Charsets.ISO_8859_1) }
        fun addObjectBytes(header: String, bytes: ByteArray, footer: String) {
            objects += header.toByteArray(Charsets.ISO_8859_1) + bytes + footer.toByteArray(Charsets.ISO_8859_1)
        }
        fun footer(pageIndex: Int): String = buildString {
            append("0.0 0.43 0.49 rg 42 60 511 1.5 re f\n")
            append("BT /F1 7 Tf 50 45 Td (Contacts: +225 27 22 24 75 07 / +225 07 49 78 14 85   Mail: Sankofaafrik@gmail.com) Tj ET\n")
            append("BT /F1 7 Tf 50 33 Td (2 plateaux vallon rue Emile boga doudou - immeuble Vanda RDC appartement 01) Tj ET\n")
            append("BT /F1 7 Tf 50 21 Td (SARL au Capital de 1.000.000 - RCCM : CI-ABJ-03-2023-B12-07271 - RCC : 2305716M) Tj ET\n")
            append("BT /F2 7 Tf 525 21 Td (${pageIndex + 1}/$totalPages) Tj ET\n")
        }
        fun header(isCover: Boolean): String = buildString {
            if (logo != null) append("q 285 0 0 54 48 760 cm /Logo Do Q\n") else append("BT /F2 28 Tf 52 775 Td (SANKOFA AFRIK) Tj ET\n")
            append("BT /F1 7 Tf 382 797 Td (Contacts: +225 27 22 24 75 07) Tj ET\n")
            append("BT /F1 7 Tf 382 786 Td (Mail: Sankofaafrik@gmail.com) Tj ET\n")
            append("BT /F1 7 Tf 382 775 Td (2 plateaux vallon rue Emile boga doudou) Tj ET\n")
            append("BT /F1 7 Tf 382 764 Td (immeuble Vanda RDC appartement 01) Tj ET\n")
            append("BT /F1 7 Tf 382 753 Td (SARL au Capital de 1.000.000) Tj ET\n")
            append("BT /F1 7 Tf 382 742 Td (RCCM : CI-ABJ-03-2023-B12-07271) Tj ET\n")
            append("BT /F1 7 Tf 382 731 Td (RCC : 2305716M) Tj ET\n")
            append("0.0 0.43 0.49 rg 42 718 511 2 re f\n")
            append("BT /F2 12 Tf 500 724 Td (SARL) Tj ET\n")
            if (!isCover) append("BT /F2 9 Tf 50 704 Td (${escape(title)} - ${escape(contractReference)}) Tj ET\n")
        }
        fun watermark(): String = "0.93 0.96 0.97 rg BT /F2 56 Tf 126 420 Td (SANKOFA AFRIK) Tj ET 0 0 0 rg\n"

        addObject("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n")
        val pageObjectNumbers = (0 until totalPages).map { 3 + it * 2 }
        addObject("2 0 obj << /Type /Pages /Kids [${pageObjectNumbers.joinToString(" ") { "$it 0 R" }}] /Count $totalPages >> endobj\n")
        val fontRegularObj = 3 + totalPages * 2
        val fontBoldObj = fontRegularObj + 1
        val imageObj = if (logo != null) fontBoldObj + 1 else null

        fun addPage(pageIndex: Int, contentBuilder: StringBuilder.() -> Unit) {
            val pageObj = 3 + pageIndex * 2
            val contentObj = pageObj + 1
            val resourcesImage = if (imageObj != null) "/XObject << /Logo $imageObj 0 R >>" else ""
            addObject("$pageObj 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 $fontRegularObj 0 R /F2 $fontBoldObj 0 R >> $resourcesImage >> /Contents $contentObj 0 R >> endobj\n")
            val content = buildString { contentBuilder() }
            val contentBytes = content.toByteArray(Charsets.ISO_8859_1)
            addObjectBytes("$contentObj 0 obj << /Length ${contentBytes.size} >> stream\n", contentBytes, "\nendstream endobj\n")
        }

        addPage(0) {
            append(header(true))
            append("BT /F2 15 Tf 134 650 Td (${escape(title)}) Tj ET\n")
            append("BT /F2 10 Tf 118 626 Td (${escape(subtitle)}) Tj ET\n")
            append("0.0 0.43 0.49 rg 135 606 325 1.2 re f 0 0 0 rg\n")
            append("BT /F1 10 Tf 178 572 Td (Dossier : ${escape(dossierReference)}) Tj ET\n")
            append("BT /F1 10 Tf 178 552 Td (Contrat : ${escape(contractReference)}) Tj ET\n")
            append("BT /F1 10 Tf 178 532 Td (Fait a Abidjan, le ${LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy"))}) Tj ET\n")
            append("BT /F2 10 Tf 215 480 Td (DOCUMENT CONTRACTUEL) Tj ET\n")
            append("BT /F1 9 Tf 135 455 Td (Convention generee par la plateforme Sankofa Afrik) Tj ET\n")
            append(footer(0))
        }

        bodyPages.forEachIndexed { bodyIndex, pageLines ->
            val pageIndex = 1 + bodyIndex
            addPage(pageIndex) {
                append(watermark())
                append(header(false))
                var y = 680
                pageLines.forEach { (line, bold) ->
                    if (line.isBlank()) { y -= 8; return@forEach }
                    val font = if (bold) "F2" else "F1"
                    val size = if (bold) 10 else 9
                    val x = if (bold) 60 else 50
                    append("BT /$font $size Tf $x $y Td (${escape(line)}) Tj ET\n")
                    y -= if (bold) 15 else 12
                }
                append(footer(pageIndex))
            }
        }

        addPage(totalPages - 1) {
            append(header(false))
            append("BT /F2 13 Tf 238 660 Td (SIGNATURES) Tj ET\n")
            append("BT /F1 9 Tf 65 637 Td (Preceder la signature de la mention \"lu et approuve\" le cas echeant.) Tj ET\n")
            val yTop = 560
            append("BT /F2 10 Tf 62 $yTop Td (LE RESERVANT) Tj ET\n")
            append("BT /F2 10 Tf 242 $yTop Td (LE NOTAIRE) Tj ET\n")
            append("BT /F2 10 Tf 415 $yTop Td (L'ACQUEREUR) Tj ET\n")
            append("0.0 0.0 0.0 RG 50 ${yTop-85} m 190 ${yTop-85} l S 225 ${yTop-85} m 365 ${yTop-85} l S 400 ${yTop-85} m 545 ${yTop-85} l S\n")
            append("BT /F1 8 Tf 60 ${yTop-105} Td (SANKOFA AFRIK SARL) Tj ET\n")
            append("BT /F1 8 Tf 235 ${yTop-105} Td (Notaire affecte) Tj ET\n")
            append("BT /F1 8 Tf 410 ${yTop-105} Td (Acquereur / Reservataire) Tj ET\n")
            var metaY = 365
            signatureMeta.forEach { meta ->
                append("BT /F1 9 Tf 65 $metaY Td (${escape(meta)}) Tj ET\n")
                metaY -= 16
            }
            append("BT /F2 9 Tf 65 270 Td (Verification document) Tj ET\n")
            append("BT /F1 8 Tf 65 252 Td (Reference dossier : ${escape(dossierReference)}) Tj ET\n")
            append("BT /F1 8 Tf 65 238 Td (Reference contrat : ${escape(contractReference)}) Tj ET\n")
            append("0.0 0.43 0.49 rg 470 245 55 55 re S 0 0 0 rg\n")
            append("BT /F1 6 Tf 476 270 Td (QR VERIF.) Tj ET\n")
            append("BT /F1 6 Tf 478 258 Td (A ACTIVER) Tj ET\n")
            append(footer(totalPages - 1))
        }

        addObject("$fontRegularObj 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n")
        addObject("$fontBoldObj 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj\n")
        if (logo != null && imageObj != null) {
            addObjectBytes(
                "$imageObj 0 obj << /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${logo.rgbFlate.size} >> stream\n",
                logo.rgbFlate,
                "\nendstream endobj\n"
            )
        }
        val out = ByteArrayOutputStream()
        out.write("%PDF-1.4\n".toByteArray(Charsets.ISO_8859_1))
        val offsets = mutableListOf(0)
        objects.forEach { obj ->
            offsets += out.size()
            out.write(obj)
        }
        val xrefOffset = out.size()
        out.write("xref\n0 ${objects.size + 1}\n".toByteArray(Charsets.ISO_8859_1))
        out.write("0000000000 65535 f \n".toByteArray(Charsets.ISO_8859_1))
        offsets.drop(1).forEach { out.write(String.format("%010d 00000 n \n", it).toByteArray(Charsets.ISO_8859_1)) }
        out.write("trailer << /Size ${objects.size + 1} /Root 1 0 R >>\nstartxref\n$xrefOffset\n%%EOF".toByteArray(Charsets.ISO_8859_1))
        return out.toByteArray()
    }

}