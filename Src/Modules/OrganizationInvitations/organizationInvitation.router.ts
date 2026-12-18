import { FastifyInstance } from 'fastify'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { authorize } from '../../Infrastructure/Plugins/hooks/authorization.hook'
import { organizationInvitationController } from './organizationInvitation.controller'
import { organizationInvitationValidator } from './organizationInvitation.validator'

export const organizationInvitationRouter = (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['organization Invitation'] }
  })
  app.addHook('preHandler', authenticate.user)

  app.post(
    '/:organizationId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        summary: 'Create and send an organization invitation',
        params: organizationInvitationValidator.organizationId,
        body: organizationInvitationValidator.create,
      },
      preHandler: [authorize.role(['admin', 'owner'])],
    },
    organizationInvitationController.create,
  )

  app.get(
    '/:organizationId',
    {
      schema: {
        summary: 'List or search invitations for an organization',
        params: organizationInvitationValidator.organizationId,
        querystring: organizationInvitationValidator.query,
      },
      preHandler: [authorize.role(['admin', 'owner'])],
    },
    organizationInvitationController.query,
  )

  app.get(
    '/:organizationId/:invitationId',
    {
      schema: {
        summary: 'Get organization invitation details by ID',
        params: organizationInvitationValidator.invitationId,
      },
      preHandler: [authorize.role(['admin', 'owner'])],
    },
    organizationInvitationController.getById,
  )

  app.patch(
    '/:organizationId/:invitationId',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Update or resend an organization invitation',
        params: organizationInvitationValidator.invitationId,
        body: organizationInvitationValidator.update,
      },
      preHandler: [authorize.role(['admin', 'owner'])],
    },
    organizationInvitationController.update,
  )

  app.patch(
    '/accept/:token',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Accept an organization invitation using token',
        params: organizationInvitationValidator.accept,
      },
    },
    organizationInvitationController.accept,
  )
}
