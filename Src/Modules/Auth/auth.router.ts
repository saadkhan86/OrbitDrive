import { FastifyInstance } from 'fastify'
import { authController } from './auth.controller'
import { authValidator } from './auth.validator'

export const authRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = {
      ...route.schema,
      tags: ['Auth'],
    }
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
      schema: {
        summary: 'Google OAuth sign-in / sign-up',
        body: authValidator.googleAuth,
      },
    },
    authController.googleAuth,
  )

  app.post(
    '/signup',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Register a new user account',
        body: authValidator.signup,
      },
    },
    authController.signup,
  )

  app.post(
    '/login',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Authenticate user and issue tokens',
        body: authValidator.login,
      },
    },
    authController.login,
  )

  app.post(
    '/forgot-password',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Send password reset OTP to email',
        body: authValidator.email,
      },
    },
    authController.forgotPassword,
  )

  app.patch(
    '/reset-password',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Reset password using OTP',
        body: authValidator.passwordReset,
      },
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
        summary: 'Refresh access token',
        body: authValidator.refreshToken,
      },
    },
    authController.refresh,
  )
}
