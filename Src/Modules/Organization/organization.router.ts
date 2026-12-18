import { FastifyInstance } from 'fastify'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { organizationValidator } from './organization.validator'
import { organizationController } from './organization.controller'

export const organizationRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['organization'] }
  })
  app.addHook('preHandler', authenticate.user)

  app.post(
    '/',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Create a new organization',
        body: organizationValidator.create,
      },
    },
    organizationController.create,
  )

  app.get(
    '/',
    {
      schema: {
        summary: 'List or search organizations',
        querystring: organizationValidator.query,
      },
    },
    organizationController.query,
  )

  app.get(
    '/:organizationId',
    {
      schema: {
        summary: 'Get organization details by ID',
        params: organizationValidator.organizationId,
      },
    },
    organizationController.getById,
  )

  app.patch(
    '/:organizationId',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Update organization details',
        body: organizationValidator.update,
        params: organizationValidator.organizationId,
      },
    },
    organizationController.update,
  )

  app.delete(
    '/:organizationId',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Delete an organization',
        params: organizationValidator.organizationId,
      },
    },
    organizationController.delete,
  )
}
