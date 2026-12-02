package com.sankofa.application.controller

import jakarta.annotation.security.RolesAllowed
import com.sankofa.application.security.Roles

import com.sankofa.domain.dao.UserDao
import com.sankofa.application.service.UserMapper
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType
import java.util.UUID

@RolesAllowed(Roles.SUPER_ADMIN, Roles.ADMIN)
@Path("/api/users")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class UserController(private val userDao: UserDao) {
    @GET
    fun list() = userDao.listAll().map(UserMapper::toResponse)

    @GET
    @Path("/{id}")
    fun get(@PathParam("id") id: UUID) = userDao.findById(id)?.let(UserMapper::toResponse)
        ?: throw NotFoundException("Utilisateur introuvable")
}
