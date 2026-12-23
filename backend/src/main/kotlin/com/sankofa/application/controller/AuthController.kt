package com.sankofa.application.controller

import jakarta.annotation.security.PermitAll

import com.sankofa.application.dto.request.LoginRequest
import com.sankofa.application.dto.request.RegisterRequest
import com.sankofa.application.service.AuthService
import jakarta.ws.rs.*
import jakarta.ws.rs.core.MediaType

@PermitAll
@Path("/api/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
class AuthController(private val authService: AuthService, private val currentUser: com.sankofa.application.security.CurrentUser) {
    @POST
    @Path("/register")
    fun register(request: RegisterRequest) = authService.register(request)

    @POST
    @Path("/login")
    fun login(request: LoginRequest) = authService.login(request)

    @GET
    @Path("/me")
    @io.quarkus.security.Authenticated
    fun me() = authService.me(currentUser.email)
}
