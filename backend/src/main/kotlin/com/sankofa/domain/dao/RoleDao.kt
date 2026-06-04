package com.sankofa.domain.dao

import com.sankofa.domain.entity.Role
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class RoleDao : PanacheRepositoryBase<Role, UUID> {
    fun findByName(name: String): Role? = find("name", name).firstResult()
}
