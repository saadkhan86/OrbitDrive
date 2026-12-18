import type { FastifyInstance } from 'fastify'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { notificationController } from './notification.controller'
import { notificationValidator } from './notification.validator'

export const notificationRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = {
      ...route.schema,
      tags: ['Notifications'],
    }
  })

  app.get(
    '/',
    {
      preHandler: [authenticate.user],
      schema: {
        summary: 'List or search notifications for current user',
      },
    },
    notificationController.query,
  )

  app.get(
    '/:notificationId',
    {
      preHandler: [authenticate.user],
      schema: {
        summary: 'Get notification details by ID',
      },
    },
    notificationController.findById,
  )

  app.patch(
    '/read',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authenticate.user],
      schema: {
        summary: 'Mark selected notifications as read',
        body: notificationValidator.notificationArray,
      },
    },
    notificationController.markAsRead,
  )

  app.delete(
    '/delete',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authenticate.user],
      schema: {
        summary: 'Delete selected notifications',
        body: notificationValidator.notificationArray,
      },
    },
    notificationController.delete,
  )
}
