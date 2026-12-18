import { FastifyInstance } from 'fastify'
import { clientValidator } from './client.validator'
import { clientController } from './client.controller'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { authorize } from '../../Infrastructure/Plugins/hooks/authorization.hook'

export const clientRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['clients'] }
  })

  app.addHook('preHandler', authenticate.user)

  app.post(
    '/',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authorize.role(['owner', 'admin', 'member'])],
      schema: {
        summary: 'Create a new client in an organization',
        params: clientValidator.organizationId,
        body: clientValidator.create,
      },
    },
    clientController.create,
  )

  app.get(
    '/',
    {
      preHandler: [authorize.role()],
      schema: {
        summary: 'List or search clients in an organization',
        params: clientValidator.organizationId,
        querystring: clientValidator.query,
      },
    },
    clientController.query,
  )

  app.get(
    '/:clientId',
    {
      preHandler: [authorize.role()],
      schema: {
        summary: 'Get client details by ID',
        params: clientValidator.clientId,
      },
    },
    clientController.getById,
  )

  app.patch(
    '/:clientId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authorize.role(['owner', 'admin', 'member'])],
      schema: {
        summary: 'Update client details',
        params: clientValidator.clientId,
        body: clientValidator.update,
      },
    },
    clientController.update,
  )

  app.delete(
    '/:clientId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authorize.role(['owner', 'admin'])],
      schema: {
        summary: 'Delete a client from an organization',
        params: clientValidator.clientId,
      },
    },
    clientController.delete,
  )
}
