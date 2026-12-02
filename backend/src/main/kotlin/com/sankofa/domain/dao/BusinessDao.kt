package com.sankofa.domain.dao

import com.sankofa.domain.entity.CoOwnership
import com.sankofa.domain.entity.InvestmentProject
import com.sankofa.domain.entity.TontineGroup
import io.quarkus.hibernate.orm.panache.kotlin.PanacheRepositoryBase
import jakarta.enterprise.context.ApplicationScoped
import java.util.UUID

@ApplicationScoped
class InvestmentProjectDao : PanacheRepositoryBase<InvestmentProject, UUID>

@ApplicationScoped
class CoOwnershipDao : PanacheRepositoryBase<CoOwnership, UUID>

@ApplicationScoped
class TontineGroupDao : PanacheRepositoryBase<TontineGroup, UUID>
