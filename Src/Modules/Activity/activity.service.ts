import { CustomError } from '../../ErrorHandler/CustomError'
import { db } from '../../Infrastructure/Database/config/database.config'
import { cursorUtils } from '../../Utils/Cursor/cursor.utils'
import AuditLogRepo from '../AuditLog/AuditLog.repo'
import { VAuth } from '../Auth/auth.validator'
import ClientRepo from '../Client/Client.repo'
import DealRepo from '../Deal/Deal.repo'
import ActivityRepo from './Activity.repo'
import { VActivity } from './activity.validator'

export const activityService = {
  create: async (
    user: VAuth.userId,
    param: VActivity.organizationId,
    body: VActivity.create,
  ) => {
    const createdActivity = await db.transaction(async (tx) => {
      const created = await ActivityRepo.create(tx, {
        ...body,
        organizationId: param.organizationId,
        userId: user.userId,
      })
      if (!created) throw new CustomError(500)
      await AuditLogRepo.create(tx, {
        organizationId: param.organizationId,
        userId: user.userId,
        action: 'create',
        entityType: 'activity',
        entityId: created.id,
        metadata: {
          title: created.title,
          type: created.type,
          clientId: created.clientId,
          dealId: created.dealId,
        },
      })
      return created
    })
    return createdActivity
  },
  query: async (
    organization: VActivity.organizationId,
    query: VActivity.query,
  ) => {
    const decodedCursor = cursorUtils.decode(query.cursor)
    const cursor = decodedCursor
      ? { id: decodedCursor.id, createdAt: new Date(decodedCursor.createdAt) }
      : null
    const activities = await ActivityRepo.query({
      ...organization,
      ...query,
      cursor,
    })
    const hasNextPage = activities.length > query.limit
    const data = activities.slice(0, query.limit - 1)
    const lastActivity = data[data.length - 1]
    const nextCursor =
      hasNextPage && lastActivity
        ? cursorUtils.encode({
            id: lastActivity.id,
            createdAt: new Date(lastActivity.createdAt).toISOString(),
          })
        : null

    return { data, pagination: { limit: query.limit, hasNextPage, nextCursor } }
  },
  findById: async (param: VActivity.activityId) => {
    const foundActivity = await ActivityRepo.findById({ ...param })

    if (!foundActivity) {
      throw new CustomError(404)
    }

    return foundActivity
  },
  findByClient: async (param: { clientId: string; organizationId: string }) => {
    const client = await ClientRepo.getById(param)
    if (!client) {
      throw new CustomError(404)
    }
    return await ActivityRepo.findByClient(param)
  },
  findByDeal: async (param: { dealId: string; organizationId: string }) => {
    const deal = await DealRepo.findById(param)
    if (!deal) {
      throw new CustomError(404)
    }
    return await ActivityRepo.findByDeal(param)
  },
  update: async (
    user: VAuth.userId,
    param: VActivity.activityId,
    body: VActivity.update,
  ) => {
    const existingActivity = await ActivityRepo.findById({ ...param })

    if (!existingActivity) {
      throw new CustomError(404)
    }

    if (body.clientId) {
      const client = await ClientRepo.getById({
        clientId: body.clientId,
        ...param,
      })

      if (!client) {
        throw new CustomError(404)
      }
    }

    if (body.dealId) {
      const deal = await DealRepo.findById({
        dealId: body.dealId,
        ...param,
      })

      if (!deal) {
        throw new CustomError(404)
      }

      const clientId =
        body.clientId !== undefined
          ? body.clientId
          : existingActivity.client?.id

      if (clientId && deal.client.id !== clientId) {
        throw new CustomError(
          409,
          'Deal does not belong to the specified client',
        )
      }
    }

    const updatedActivity = await db.transaction(async (tx) => {
      const updated: NonNullable<any> = await ActivityRepo.update(tx, {
        ...param,
        ...body,
      })
      await AuditLogRepo.create(tx, {
        organizationId: param.organizationId,
        userId: user.userId,
        action: 'update',
        entityType: 'activity',
        entityId: updated.id,
        metadata: {
          previous: {
            title: existingActivity.title,
            type: existingActivity.type,
            clientId: existingActivity.client?.id,
            dealId: existingActivity.deal?.id,
          },
          updated: {
            title: updated.title,
            type: updated.type,
            clientId: updated.clientId,
            dealId: updated.dealId,
          },
        },
      })
    })

    return updatedActivity
  },
  delete: async (user: VAuth.userId, param: VActivity.activityId) => {
    const existingActivity = await ActivityRepo.findById({ ...param })

    if (!existingActivity) {
      throw new CustomError(404)
    }

    await db.transaction(async (tx) => {
      await ActivityRepo.delete(tx, { ...param })
      await AuditLogRepo.create(tx, {
        organizationId: param.organizationId,
        userId: user.userId,
        action: 'delete',
        entityType: 'activity',
        entityId: existingActivity.id,
        metadata: {
          title: existingActivity.title,
          type: existingActivity.type,
          clientId: existingActivity.client?.id,
          dealId: existingActivity.deal?.id,
        },
      })
    })

    return true
  },
}
