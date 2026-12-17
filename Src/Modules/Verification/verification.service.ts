import { randomInt } from 'node:crypto'
import { CustomError } from '../../ErrorHandler/CustomError'
import { tokenUtils } from '../../Utils/Token/authToken.utils'
import AuthRepo from '../Auth/Auth.repo'
import UserRepo from '../User/User.repo'
import { VVerification } from './verification.validator'
import EmailQueue from '../../Infrastructure/Queue/Queues/Email.queue'
import { redisTokenUtils } from '../../Infrastructure/Redis/Utils/redis.utils'
import { loadEnv } from '../../Config/env.config'

export const verificationService = {
  verifyEmailVerification: async (body: VVerification.emailVerification) => {
    const hashedToken = await tokenUtils.hashToken(body.token!)
    const session = await redisTokenUtils.get('email-verification', hashedToken)
    if (!session || !session.userId)
      throw new CustomError(410, 'Expired token', 'EXPIRED_TOKEN')
    const updatedUser = await AuthRepo.updateIsEmailVerified({
      userId: session.userId,
    })
    if (!updatedUser)
      throw new CustomError(
        500,
        'something went wrong while verifying email',
        'COULD_NOT_VERIFY',
      )
    await Promise.all([
      redisTokenUtils.delete('email-verification', hashedToken),
      redisTokenUtils.delete('email-verification', session.userId),
      EmailQueue.addEmailJob('user-welcome-job', {
        name: updatedUser.fullName,
        email: updatedUser.email,
      }),
    ])
    return true
  },
  resendEmailVerification: async (body: VVerification.emailVerification) => {
    const user = await UserRepo.findByEmail({ email: body.email! })
    if (!user)
      throw new CustomError(
        404,
        'User not found associated with this email',
        'USER_NOT_FOUND',
      )

    if (user.isEmailVerified)
      throw new CustomError(409, 'Email already verified', 'ALREADY_VERIFIED')
    const session = await redisTokenUtils.get('email-verification', user.id)
    if (session) throw new CustomError(409, 'OTP already sent', 'ALREADY_SENT')
    const otp = randomInt(100000, 1000000).toString()
    const hashedToken = await tokenUtils.hashToken(otp)
    await Promise.all([
      redisTokenUtils.set('email-verification', hashedToken, {
        userId: user.id,
      }),
      redisTokenUtils.set('email-verification', user.id, {
        hashToken: hashedToken,
      }),
      EmailQueue.addEmailJob('email-verification-job', {
        email: user.email,
        name: user.fullName,
        token: otp,
        expiresIn: loadEnv.TOKEN_EXPIRE_TIME,
      }),
    ])
    return true
  },
  passwordResetVerification: async (body: VVerification.passwordReset) => {
    const hashedToken = await tokenUtils.hashToken(body.token)
    const session = await redisTokenUtils.get('password-reset', hashedToken)
    if (!session || !session.userId) {
      throw new CustomError(400, 'OTP has been expired', 'EXPIRED_TOKEN')
    }
    await Promise.all([
      redisTokenUtils.delete('password-reset', hashedToken),
      redisTokenUtils.delete('password-reset', session.userId),
    ])
    const hashedUserId = await tokenUtils.hashToken(session.userId)
    await redisTokenUtils.set('password-reset', hashedUserId, {
      userId: session.userId,
    })
    return session.userId
  },
}
