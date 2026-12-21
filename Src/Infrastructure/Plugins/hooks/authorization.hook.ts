import { FastifyRequest } from 'fastify'
import { OrganizationRole } from '../../../Modules/OrganizationMember/organizationMember.types'
import { VOrganizationMember } from '../../../Modules/OrganizationMember/organizationMember.validator'
import OrganizationMembersRepo from '../../../Modules/OrganizationMember/OrganizationMembers.repo'
import { CustomError } from '../../../ErrorHandler/CustomError'
import { VOrganizationInvitation } from '../../../Modules/OrganizationInvitations/organizationInvitation.validator'
import OrganizationInvitationRepo from '../../../Modules/OrganizationInvitations/OrganizationInvitation.repo'
import OrganizationRepo from '../../../Modules/Organization/Organization.repo'
import DealRepo from '../../../Modules/Deal/Deal.repo'
import { VDeal } from '../../../Modules/Deal/deal.validator'

export const authorize = {
  role: (
    allowedRoles: OrganizationRole[] = ['admin', 'member', 'owner', 'viewer'],
  ) => {
    return async (request: FastifyRequest) => {
      const params = request.params as VOrganizationMember.organizationId
      const member = await OrganizationMembersRepo.getByUserId({
        organizationId: params.organizationId,
        userId: request.user.userId,
      })
      if (!member) throw new CustomError(403)
      if (!allowedRoles.includes(member.role)) throw new CustomError(403)
    }
  },
  manageMember: () => {
    return async (request: FastifyRequest) => {
      const action = request.method === 'PATCH' ? 'update' : 'delete'
      if (
        action == 'update' &&
        (request.body as VOrganizationMember.role).role == 'owner'
      ) {
        throw new CustomError(403)
      }
      const params = request.params as VOrganizationMember.memberId
      const targetMember = await OrganizationMembersRepo.getById({ ...params })
      if (!targetMember) throw new CustomError(404)
      if (targetMember.user.id === request.user.userId)
        throw new CustomError(400, `you can not ${action} yourself`)
      const requestingMember = await OrganizationMembersRepo.getByUserId({
        organizationId: params.organizationId,
        userId: request.user.userId,
      })
      if (!requestingMember) throw new CustomError(403)
      if (targetMember.role === 'owner')
        throw new CustomError(403, `you can not ${action} owner`)
      if (requestingMember.role === 'admin' && targetMember.role === 'admin')
        throw new CustomError(
          403,
          `only owner of this organization can ${action} ${targetMember.role}`,
        )
    }
  },
  manageInvitation: () => {
    return async (request: FastifyRequest) => {
      const params = request.params as VOrganizationInvitation.invitationId
      const invitation = await OrganizationInvitationRepo.getById({ ...params })
      if (!invitation) throw new CustomError(404)
      const organization = await OrganizationRepo.getById({
        organizationId: params.organizationId,
      })
      if (!organization) throw new CustomError(404)
      if (request.user.userId != organization.owner.id) {
        throw new CustomError(403)
      }
    }
  },
  updateDeal: () => {
    return async (request: FastifyRequest) => {
      const params = request.params as VDeal.dealId
      const body = request.body as VDeal.update

      const organizationMember = await OrganizationMembersRepo.getByUserId({
        userId: request.user.userId,
        organizationId: params.organizationId,
      })

      if (!organizationMember) {
        throw new CustomError(404)
      }

      if (organizationMember.role === 'viewer') {
        throw new CustomError(403)
      }

      const deal = await DealRepo.findById({ ...params })

      if (!deal) {
        throw new CustomError(404)
      }

      const isAdmin =
        organizationMember.role === 'admin' ||
        organizationMember.role === 'owner'

      const isAssignedMember = request.user.userId === deal.assignedTo?.id

      if (!isAdmin && !isAssignedMember) {
        throw new CustomError(403)
      }
    }
  },
}
