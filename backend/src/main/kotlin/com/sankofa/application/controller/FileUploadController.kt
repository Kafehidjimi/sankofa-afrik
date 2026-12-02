package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles
import jakarta.annotation.security.PermitAll
import io.quarkus.security.Authenticated

import com.sankofa.application.service.PropertyService
import com.sankofa.domain.enums.PropertyMediaType
import jakarta.ws.rs.BeanParam
import jakarta.ws.rs.Consumes
import jakarta.ws.rs.GET
import jakarta.ws.rs.POST
import jakarta.ws.rs.Path
import jakarta.ws.rs.PathParam
import jakarta.ws.rs.Produces
import jakarta.ws.rs.QueryParam
import jakarta.ws.rs.WebApplicationException
import jakarta.ws.rs.core.MediaType
import jakarta.ws.rs.core.Response
import org.jboss.resteasy.reactive.RestForm
import org.jboss.resteasy.reactive.multipart.FileUpload
import java.nio.file.Files
import java.nio.file.Paths
import java.nio.file.StandardCopyOption
import java.time.Instant
import java.util.UUID

class KycUploadForm {
    @RestForm("file")
    lateinit var file: FileUpload
}

class PropertyUploadForm {
    @RestForm("file")
    lateinit var file: FileUpload
}

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/files")
class FileUploadController(private val propertyService: PropertyService) {

    private fun backendRoot(): java.nio.file.Path {
        var current = Paths.get("").toAbsolutePath()
        while (current.parent != null) {
            if (Files.exists(current.resolve("build.gradle.kts")) && Files.exists(current.resolve("src/main"))) return current
            current = current.parent
        }
        return Paths.get("").toAbsolutePath()
    }

    private fun uploadDir(section: String): java.nio.file.Path = backendRoot().resolve("uploads").resolve(section)

    private fun sanitize(fileName: String): String = fileName.replace(" ", "_").replace("[^a-zA-Z0-9._-]".toRegex(), "")

    private fun saveFile(form: FileUpload, section: String, allowed: Set<String>): Triple<String, String, Long> {
        val originalName = sanitize(form.fileName())
        val ext = originalName.substringAfterLast('.', "").lowercase()
        if (ext !in allowed) throw WebApplicationException("Format de fichier non autorisé: .$ext", Response.Status.BAD_REQUEST)
        val dir = uploadDir(section)
        Files.createDirectories(dir)
        val finalFileName = "${Instant.now().toEpochMilli()}-$originalName"
        val destination = dir.resolve(finalFileName)
        Files.copy(form.uploadedFile(), destination, StandardCopyOption.REPLACE_EXISTING)
        return Triple(finalFileName, "/api/files/$section/$finalFileName", Files.size(destination))
    }

    @Authenticated
    @POST
    @Path("/kyc/upload")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Produces(MediaType.APPLICATION_JSON)
    fun uploadKyc(@BeanParam form: KycUploadForm): Map<String, Any> {
        val (fileName, fileUrl, fileSize) = saveFile(form.file, "kyc", setOf("pdf", "jpg", "jpeg", "png", "webp"))
        return mapOf("fileName" to fileName, "fileUrl" to fileUrl, "fileSize" to fileSize)
    }

    /** Photos du site (diaporama, réalisations, bannières des pages), envoyées depuis l'admin CMS. */
    @POST
    @Path("/cms/upload")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Produces(MediaType.APPLICATION_JSON)
    fun uploadCmsImage(@BeanParam form: PropertyUploadForm): Map<String, Any> {
        val (fileName, fileUrl, fileSize) = saveFile(form.file, "cms", setOf("jpg", "jpeg", "png", "webp"))
        return mapOf("fileName" to fileName, "fileUrl" to fileUrl, "fileSize" to fileSize)
    }

    @PermitAll
    @GET
    @Path("/cms/{fileName}")
    @Produces(MediaType.APPLICATION_OCTET_STREAM)
    fun getCmsImage(@PathParam("fileName") fileName: String): Response = serve("cms", fileName)

    @POST
    @Path("/properties/{propertyId}/photos")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Produces(MediaType.APPLICATION_JSON)
    fun uploadPropertyPhoto(@PathParam("propertyId") propertyId: UUID, @QueryParam("category") category: String?, @QueryParam("primary") primary: Boolean?, @BeanParam form: PropertyUploadForm) =
        savePropertyFile(propertyId, form.file, PropertyMediaType.PHOTO, category, primary ?: false, "properties/photos", setOf("jpg", "jpeg", "png", "webp"))

    @POST
    @Path("/properties/{propertyId}/documents")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    @Produces(MediaType.APPLICATION_JSON)
    fun uploadPropertyDocument(@PathParam("propertyId") propertyId: UUID, @QueryParam("category") category: String?, @BeanParam form: PropertyUploadForm) =
        savePropertyFile(propertyId, form.file, PropertyMediaType.DOCUMENT, category, false, "properties/documents", setOf("pdf", "doc", "docx", "jpg", "jpeg", "png"))

    private fun savePropertyFile(propertyId: UUID, upload: FileUpload, mediaType: PropertyMediaType, category: String?, isPrimary: Boolean, section: String, allowed: Set<String>): Any {
        val (fileName, fileUrl, fileSize) = saveFile(upload, section, allowed)
        return propertyService.addMedia(propertyId, mediaType, fileName, fileUrl, upload.contentType(), fileSize, category, isPrimary)
    }

    private fun serve(section: String, fileName: String): Response {
        val cleanName = sanitize(fileName)
        val filePath = uploadDir(section).resolve(cleanName)
        if (!Files.exists(filePath)) return Response.status(Response.Status.NOT_FOUND).build()
        val type = when (cleanName.substringAfterLast('.', "").lowercase()) {
            "jpg", "jpeg" -> "image/jpeg"; "png" -> "image/png"; "webp" -> "image/webp"; "pdf" -> "application/pdf"
            else -> MediaType.APPLICATION_OCTET_STREAM
        }
        return Response.ok(filePath.toFile(), type).header("Content-Disposition", "inline; filename=\"$cleanName\"").build()
    }

    @GET
    @Path("/kyc/{fileName}")
    @Produces(MediaType.APPLICATION_OCTET_STREAM)
    fun getKycFile(@PathParam("fileName") fileName: String): Response = serve("kyc", fileName)

    @PermitAll
    @GET
    @Path("/properties/photos/{fileName}")
    @Produces(MediaType.APPLICATION_OCTET_STREAM)
    fun getPropertyPhoto(@PathParam("fileName") fileName: String): Response = serve("properties/photos", fileName)

    @PermitAll
    @GET
    @Path("/properties/documents/{fileName}")
    @Produces(MediaType.APPLICATION_OCTET_STREAM)
    fun getPropertyDocument(@PathParam("fileName") fileName: String): Response = serve("properties/documents", fileName)
}
