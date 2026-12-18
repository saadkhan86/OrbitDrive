import type { FastifyInstance } from 'fastify'
import { taskValidator } from './task.validator'
import { taskController } from './task.controller'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { authorize } from '../../Infrastructure/Plugins/hooks/authorization.hook'

export const taskRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = {
      ...route.schema,
      tags: ['Tasks'],
    }
  })
  app.addHook('preHandler', authenticate.user)

  app.post(
    '/',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authorize.role(['owner', 'admin'])],
      schema: {
        summary: 'Create a new task in an organization',
        params: taskValidator.organizationId,
        body: taskValidator.create,
      },
    },
    taskController.create,
  )

  app.get(
    '/',
    {
      preHandler: [authorize.role()],
      schema: {
        summary: 'List or search tasks in an organization',
        params: taskValidator.organizationId,
        querystring: taskValidator.query,
      },
    },
    taskController.query,
  )

  app.get(
    '/:taskId',
    {
      preHandler: [authorize.role()],
      schema: {
        summary: 'Get task details by ID',
        params: taskValidator.taskId,
      },
    },
    taskController.findById,
  )

  app.patch(
    '/:taskId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authorize.role(['owner', 'admin', 'member'])],
      schema: {
        summary: 'Update task details',
        params: taskValidator.taskId,
        body: taskValidator.update,
      },
    },
    taskController.update,
  )

  app.delete(
    '/:taskId',
    {
      config: { rateLimit: { max: 30, timeWindow: '1 minute' } },
      preHandler: [authorize.role(['owner', 'admin'])],
      schema: {
        summary: 'Delete a task from an organization',
        params: taskValidator.taskId,
      },
    },
    taskController.delete,
  )
}
