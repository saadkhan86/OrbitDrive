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
        params: dealValidator.dealId,
      },
      preHandler: authorize.role(['admin', 'owner']),
    },
    dealController.delete,
  )
}
