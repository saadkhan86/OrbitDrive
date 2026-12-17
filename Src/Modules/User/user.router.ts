import type { FastifyInstance } from 'fastify'
import { userController } from './user.controller'
import { userValidator } from './user.validator'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
export const userRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['user'] }
    route.preHandler = authenticate.user
  })
  app.get('/me', userController.me)
  app.patch(
    '/update',
    {
      schema: { body: userValidator.update },
    },
    userController.update,
  )
  app.get('/logout', userController.logout)
  app.get(
    '/query',
    {
      schema: {
        querystring: userValidator.query,
      },
    },
    userController.query,
  )
}
