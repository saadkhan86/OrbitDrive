import type { FastifyInstance } from 'fastify'
import { dealValidator } from './deal.validator'
import { dealController } from './deal.controller'
import { authorize } from '../../Infrastructure/Plugins/hooks/authorization.hook'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'

export const dealRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['deals'] }
  })
  app.addHook('preHandler', authenticate.user)

  app.post(
    '/',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        summary: 'Create a new deal in an organization',
        params: dealValidator.organizationId,
        body: dealValidator.create,
      },
      preHandler: authorize.role(['admin', 'member', 'owner']),
    },
    dealController.create,
  )

  app.get(
    '/',
    {
      schema: {
        summary: 'List or search deals in an organization',
        params: dealValidator.organizationId,
        querystring: dealValidator.query,
      },
      preHandler: authorize.role(['admin', 'member', 'owner']),
    },
    dealController.query,
  )

  app.get(
    '/:dealId',
    {
      schema: {
        summary: 'Get deal details by ID',
        params: dealValidator.dealId,
      },
      preHandler: authorize.role(['admin', 'member', 'owner']),
    },
    dealController.findById,
  )

  app.patch(
    '/:dealId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        summary: 'Update deal details',
        params: dealValidator.dealId,
        body: dealValidator.update,
      },
      preHandler: authorize.role(['admin', 'member', 'owner']),
    },
    dealController.update,
  )

  app.delete(
    '/:dealId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      schema: {
        summary: 'Delete a deal from an organization',
        params: dealValidator.dealId,
      },
      preHandler: authorize.role(['admin', 'owner']),
    },
    dealController.delete,
  )
}
