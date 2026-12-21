import { CustomError } from '../../ErrorHandler/CustomError'
import { db } from '../../Infrastructure/Database/config/database.config'
import AuditLogRepo from '../AuditLog/AuditLog.repo'
import { VAuth } from '../Auth/auth.validator'
import ClientRepo from '../Client/Client.repo'
import DealRepo from './Deal.repo'
import { VDeal } from './deal.validator'

export const dealService = {
  create: async (
    user: VAuth.userId,
    param: VDeal.organizationId,
    body: VDeal.create,
  ) => {
    const deal = await db.transaction(async (tx) => {
      const createdDeal = await DealRepo.create(tx, {
        ...body,
        organizationId: param.organizationId,
      })
      if (!createdDeal) {
        throw new CustomError(500)
      }
      await AuditLogRepo.create(tx, {
        organizationId: createdDeal.organizationId,
        userId: user.userId,
        action: 'create',
        entityType: 'deal',
        entityId: createdDeal.id,
        metadata: {
          assignedTo: createdDeal.assignedTo,
          title: createdDeal.title,
          clientId: createdDeal.clientId,
          value: createdDeal.value,
        },
      })
      return createdDeal
    })
    return deal
  },
  findById: async (param: VDeal.dealId & VDeal.organizationId) => {
    const foundDeal = await DealRepo.findById({
      dealId: param.dealId,
      organizationId: param.organizationId,
    })
    if (!foundDeal) {
      throw new CustomError(404)
    }

    return foundDeal
  },
  query: async (param: VDeal.organizationId, query: VDeal.query) => {
    const { deals, count } = await DealRepo.query({
      ...param,
      ...query,
    })
    const hasNextPage = count > query.limit
    return {
      data: deals,
      pagination: { limit: query.limit, hasNextPage, totalCount: count },
    }
  },
  update: async (
    user: VAuth.userId,
    param: VDeal.dealId & VDeal.organizationId,
    body: VDeal.update,
  ) => {
    const prev = await DealRepo.findById({
      dealId: param.dealId,
      organizationId: param.organizationId,
    })

    if (!prev) throw new CustomError(404)
    const previous: Record<string, unknown> = {}
    const updated: Record<string, unknown> = {}

    for (const key of Object.keys(body) as (keyof VDeal.update)[]) {
      const oldValue = prev[key as keyof typeof prev]
      const newValue = body[key as keyof typeof body]

      if (newValue === undefined || oldValue === newValue) continue

      previous[key] = oldValue
      updated[key] = newValue
    }

    const updatedDeal = await db.transaction(async (tx) => {
      const updated = await DealRepo.update(tx, {
        dealId: param.dealId,
        organizationId: param.organizationId,
        ...body,
      })

      if (!updated) throw new CustomError(500)

      if (Object.keys(updated).length > 0) {
        await AuditLogRepo.create(tx, {
          organizationId: updated.organizationId,
          userId: user.userId,
          action: 'update',
          entityType: 'deal',
          entityId: updated.id,
          metadata: {
            previous,
            updated,
          },
        })
      }

      return updated
    })

    return updatedDeal
  },
  delete: async (
    user: VAuth.userId,
    param: VDeal.organizationId & VDeal.dealId,
  ) => {
    const deletedDeal = await db.transaction(async (tx) => {
      const deleted = await DealRepo.delete(tx, {
        dealId: param.dealId,
        organizationId: param.organizationId,
      })
      if (!deleted) throw new CustomError(404)
      await AuditLogRepo.create(tx, {
        organizationId: param.organizationId,
        userId: user.userId,
        action: 'delete',
        entityType: 'deal',
        entityId: deleted.id,
        metadata: {
          title: deleted.title,
          clientId: deleted.clientId,
          value: deleted.value,
        },
      })
    })
    return true
  },
}
