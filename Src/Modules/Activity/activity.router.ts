import type { FastifyInstance } from 'fastify'
import { activityValidator } from './activity.validator'
import { activityController } from './activity.controller'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { authorize } from '../../Infrastructure/Plugins/hooks/authorization.hook'

export const activityRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = {
      ...route.schema,
      tags: ['Activities'],
    }
  })

  app.post(
    '/',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authenticate.user, authorize.role()],
      schema: {
        summary: 'Create a new activity in an organization',
        params: activityValidator.organizationId,
        body: activityValidator.create,
      },
    },
    activityController.create,
  )

  // Get all activities
  app.get(
    '/',
    {
      preHandler: [authenticate.user, authorize.role()],
      schema: {
        summary: 'List or search activities in an organization',
        params: activityValidator.organizationId,
        querystring: activityValidator.query,
      },
    },
    activityController.query,
  )

  // Get activity by ID
  app.get(
    '/:activityId',
    {
      preHandler: [authenticate.user, authorize.role()],
      schema: {
        summary: 'Get activity details by ID',
        params: activityValidator.activityId,
      },
    },
    activityController.findById,
  )

  // Get activities by client
  app.get(
    '/client/:clientId',
    {
      preHandler: [authenticate.user, authorize.role()],
      schema: {
        summary: 'Get all activities for a specific client',
        params: activityValidator.clientId,
      },
    },
    activityController.findByClient,
  )

  // Get activities by deal
  app.get(
    '/deal/:dealId',
    {
      preHandler: [authenticate.user, authorize.role()],
      schema: {
        summary: 'Get all activities for a specific deal',
        params: activityValidator.dealId,
      },
    },
    activityController.findByDeal,
  )

  // Update activity
  app.patch(
    '/:activityId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [
        authenticate.user,
        authorize.role(['admin', 'member', 'owner']),
      ],
      schema: {
        summary: 'Update activity details',
        params: activityValidator.activityId,
        body: activityValidator.update,
      },
    },
    activityController.update,
  )

  // Delete activity
  app.delete(
    '/:activityId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authenticate.user, authorize.role(['owner', 'admin'])],
      schema: {
        summary: 'Delete an activity from an organization',
        params: activityValidator.activityId,
      },
    },
    activityController.delete,
  )
}
