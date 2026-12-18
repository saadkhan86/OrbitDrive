import type { FastifyInstance } from 'fastify'
import { userController } from './user.controller'
import { userValidator } from './user.validator'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'

export const userRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['user'] }
    route.preHandler = authenticate.user
  })

  app.get(
    '/me',
    {
      schema: {
        summary: 'Get current authenticated user profile',
      },
    },
    userController.me,
  )

  app.patch(
    '/update',
    {
      schema: {
        summary: 'Update user profile details',
        body: userValidator.update,
      },
    },
    userController.update,
  )

  app.get(
    '/logout',
    {
      schema: {
        summary: 'Log out current user and invalidate session',
      },
    },
    userController.logout,
  )

  app.get(
    '/query',
    {
      schema: {
        summary: 'Search or filter users by query parameters',
        querystring: userValidator.query,
      },
    },
    userController.query,
  )
}
