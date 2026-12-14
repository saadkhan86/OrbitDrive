import { FastifyInstance } from 'fastify'
import { authController } from './auth.controller'
import { authValidator } from './auth.validator'

export const authRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['auth'] }
  })
  app.post(
    '/google',
    {
      config: {
        rateLimit: {
          max: 3,
          timeWindow: '1 minute',
        },
      },
      schema: { body: authValidator.googleAuth },
    },
    authController.googleAuth,
  )
  app.post(
    '/signup',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: { body: authValidator.signup },
    },
    authController.signup,
  )
  app.post(
    '/login',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: { body: authValidator.login },
    },
    authController.login,
  )
  app.post(
    '/forgot-password',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: { body: authValidator.email },
    },
    authController.forgotPassword,
  )
  app.patch(
    '/reset-password',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: { body: authValidator.passwordReset },
    },
    authController.resetPassword,
  )
  app.post(
    '/refresh',
    {
      config: {
        rateLimit: { max: 3, timeWindow: '1 minute' },
      },
      schema: {
        body: authValidator.refreshToken,
      },
    },
    authController.refresh,
  )
}
