package com.sankofa.application.service

import com.sankofa.application.dto.request.LoginRequest
import com.sankofa.application.dto.request.RegisterRequest
import com.sankofa.application.dto.response.AuthResponse
import com.sankofa.domain.dao.UserDao
import com.sankofa.domain.dao.RoleDao
import com.sankofa.domain.entity.User
import jakarta.enterprise.context.ApplicationScoped
import jakarta.transaction.Transactional
import jakarta.ws.rs.BadRequestException
import jakarta.ws.rs.NotAuthorizedException
import java.util.Base64

@ApplicationScoped
class AuthService(private val userDao: UserDao, private val roleDao: RoleDao) {

    @Transactional
    fun register(request: RegisterRequest): AuthResponse {
        if (userDao.existsByEmail(request.email)) {
            throw BadRequestException("Un compte existe déjà avec cet email")
        }
        val user = User().apply {
            firstName = request.firstName.trim()
            lastName = request.lastName.trim()
            email = request.email.trim().lowercase()
            phone = request.phone.trim()
            passwordHash = request.password // MVP uniquement: remplacer par BCrypt/JWT réel au sprint sécurité.
        }
        roleDao.findByName("CLIENT")?.let { user.roles.add(it) }
        userDao.persist(user)
        return AuthResponse(token = fakeToken(user.email), user = UserMapper.toResponse(user))
    }

    @Transactional
    fun login(request: LoginRequest): AuthResponse {
        val user = userDao.findByEmail(request.email.trim().lowercase())
            ?: throw NotAuthorizedException("Identifiants invalides")
        if (user.passwordHash != request.password) throw NotAuthorizedException("Identifiants invalides")
        return AuthResponse(token = fakeToken(user.email), user = UserMapper.toResponse(user))
    }

    @Transactional
    fun me(email: String) = UserMapper.toResponse(
        userDao.findByEmail(email.trim().lowercase()) ?: throw NotAuthorizedException("Utilisateur introuvable")
    )

    private fun fakeToken(email: String): String =
        Base64.getEncoder().encodeToString("SANKOFA-MVP:$email".toByteArray())
}
