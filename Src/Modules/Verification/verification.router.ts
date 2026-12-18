import { FastifyInstance } from 'fastify'
import { verificationValidator } from './verification.validator'
import { verificationController } from './verification.controller'

export const verificationRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['verification'] }
  })

  app.post(
    '/email-verification',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Verify user email address',
        body: verificationValidator.emailVerification,
      },
    },
    verificationController.emailVerification,
  )

  app.post(
    '/password-reset-vrification',
    {
      config: { rateLimit: { max: 3, timeWindow: '1 minute' } },
      schema: {
        summary: 'Verify password reset OTP or token',
        body: verificationValidator.passwordReset,
      },
    },
    verificationController.passwordResetVerification,
  )
}
