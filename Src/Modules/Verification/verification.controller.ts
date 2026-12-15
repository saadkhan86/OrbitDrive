import { FastifyReply, FastifyRequest } from 'fastify'
import { VVerification } from './verification.validator'
import { verificationService } from './verification.service'

export const verificationController = {
  emailVerification: async (request: FastifyRequest, reply: FastifyReply) => {
    const query = request.body as VVerification.emailVerification
    if (query.action === 'resend-email') {
      await verificationService.resendEmailVerification({ ...query })
      return reply
        .status(201)
        .send({ success: true, message: 'Verification email has been sent' })
    } else if (query.action === 'verify-email') {
      await verificationService.verifyEmailVerification({ ...query })
      return reply
        .status(200)
        .send({ success: true, message: 'Email verified successfully' })
    } else {
      return reply
        .status(400)
        .send({ success: false, message: 'Check your query parameters' })
    }
  },
  passwordResetVerification: async (
    request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    const token = await verificationService.passwordResetVerification({
      token: (request.body as VVerification.passwordReset).token,
    })
    return reply
      .status(200)
      .send({ success: true, message: 'Token verified successfully', token })
  },
}
