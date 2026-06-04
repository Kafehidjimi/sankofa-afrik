package com.sankofa.domain.dao

import com.sankofa.domain.entity.User
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class UserDao : PanacheRepositoryBase<User, UUID> {
    fun findByEmail(email: String): User? = find("email", email).firstResult()
    fun existsByEmail(email: String): Boolean = count("email", email) > 0
}
