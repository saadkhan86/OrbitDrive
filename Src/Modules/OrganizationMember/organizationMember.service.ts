import { CustomError } from '../../ErrorHandler/CustomError'
import { db } from '../../Infrastructure/Database'
import { getIo } from '../../Infrastructure/Socket/server.socket'
import AuditLogRepo from '../AuditLog/AuditLog.repo'
import { VAuth } from '../Auth/auth.validator'
import NotificationRepo from '../Notification/Notification.repo'
import { VOrganizationMember } from './organizationMember.validator'
import OrganizationMembersRepo from './OrganizationMembers.repo'

export const organizationMemberService = {
  getForCurrentUser: async (user: VAuth.userId) => {
    const organizations = await OrganizationMembersRepo.getForCurrentUser({
      userId: user.userId,
    })
    return organizations
  },
  query: async (
    param: VOrganizationMember.organizationId,
    query: VOrganizationMember.query,
  ) => {
    const { organizationMembers, count } = await OrganizationMembersRepo.query({
      ...param,
      ...query,
    })
    const hasNextPage = count > query.limit
    return {
      data: organizationMembers,
      pagination: { limit: query.limit, hasNextPage, totalCount: count },
    }
  },
  getById: async (param: VOrganizationMember.memberId) => {
    const member = await OrganizationMembersRepo.getById({ ...param })
    if (!member)
      throw new CustomError(404, 'organization member not found', 'NOT_FOUND')
    return member
  },
  update: async (
    user: VAuth.userId,
    param: VOrganizationMember.memberId,
    body: VOrganizationMember.role,
  ) => {
    const targetOrganizationMember = await OrganizationMembersRepo.getById({
      ...param,
    })

    if (!targetOrganizationMember) {
      throw new CustomError(404, 'organization member not found', 'NOT_FOUND')
    }

    const member = await db.transaction(async (tx) => {
      const updatedMember = await OrganizationMembersRepo.update({
        ...param,
        ...body,
      })

      await AuditLogRepo.create(tx, {
        organizationId: targetOrganizationMember.organizationId,
        action: 'create',
        entityType: 'organization_member',
        entityId: targetOrganizationMember.id,
        userId: user.userId,
        metadata: {
          changedBy: user.userId,
          newRole: updatedMember!.role,
          previousRole: targetOrganizationMember.role,
          targetMember: targetOrganizationMember.user.id,
        },
      })

      const notification = NotificationRepo.create(tx, {
        type: 'role',
        userId: targetOrganizationMember.user.id!,
        organizationId: targetOrganizationMember.organizationId,
        title: `You role has been updated from ${targetOrganizationMember.role} to ${body.role}`,
      })

      getIo()
        .to(targetOrganizationMember.user.id)
        .emit('new-notification', notification)

      return updatedMember
    })
    return member
  },
  delete: async (user: VAuth.userId, param: VOrganizationMember.memberId) => {
    const targetOrganizationMember = await OrganizationMembersRepo.getById({
      ...param,
    })
    if (!targetOrganizationMember) {
      throw new CustomError(404, 'organization member not found', 'NOT_FOUND')
    }
    if (targetOrganizationMember.user.id == user.userId) {
      throw new CustomError(
        403,
        'You cannot delete yourself',
        'CANNOT_DELETE_SELF_ROLE',
      )
    }
    const member = await db.transaction(async (tx) => {
      await Promise.all([
        OrganizationMembersRepo.delete(tx, {
          ...param,
        }),
        AuditLogRepo.create(tx, {
          organizationId: targetOrganizationMember.organizationId,
          action: 'delete',
          entityType: 'organization_member',
          entityId: targetOrganizationMember.id,
          metadata: {
            deletedBy: user.userId,
            roleOfDeletedMember: targetOrganizationMember.role,
            targetMember: targetOrganizationMember.user.id,
          },
        }),
      ])
      const notification = NotificationRepo.create(tx, {
        type: 'role',
        userId: targetOrganizationMember.user.id,
        organizationId: targetOrganizationMember.organizationId,
        title: 'You are removed from organization',
      })
      getIo()
        .to(targetOrganizationMember.user.id)
        .emit('new-notification', notification)
    })
    return true
  },
}
