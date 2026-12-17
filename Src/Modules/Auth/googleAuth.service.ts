import { CustomError } from '../../ErrorHandler/CustomError'
import { users } from '../../Infrastructure/Database/schemas/users.Schema'
import { googleClient } from '../../Infrastructure/Plugins/google/google.config'
import EmailQueue from '../../Infrastructure/Queue/Queues/Email.queue'
import { tokenUtils } from '../../Utils/Token/authToken.utils'
import UserRepo from '../User/User.repo'
import AuthRepo from './Auth.repo'
import { VAuth } from './auth.validator'

export const googleAuthService = {
  googleAuth: async (
    body: VAuth.googleAuth,
  ): Promise<{ refreshToken: string; user: typeof users.$inferSelect }> => {
    const token = body.token
    let googlePayload = null
    const ticket = await googleClient.verifyIdToken({ idToken: token })
    googlePayload = ticket.getPayload()
    if (
      !googlePayload ||
      !googlePayload.sub ||
      !googlePayload.email ||
      !googlePayload.email_verified
    ) {
      throw new CustomError(400, 'Invalid Google Token', 'INVALID_TOKEN')
    }
    let user = await UserRepo.findBypid(googlePayload.sub)
    const refreshToken = await tokenUtils.generateToken()
    if (!user) {
      if (googlePayload.email) {
        const existingUser = await AuthRepo.findByEmail({
          email: googlePayload.email,
        })
        if (existingUser) {
          await AuthRepo.updateIsEmailVerified({ userId: existingUser?.id })
        }
        user = existingUser
      }
    }
    if (!user) {
      user = await AuthRepo.create({
        fullName: googlePayload.name,
        email: googlePayload.email,
        isEmailVerified: true,
        provider: 'google',
        pid: googlePayload.sub,
        profile: { avatar: googlePayload.picture ?? null, bio: null },
        passwordHash: 'google_login',
      })
      if (user) {
        await EmailQueue.addEmailJob('user-welcome-job', {
          email: user.email,
          name: user.fullName,
        })
      }
    }
    if (!user) {
      throw new CustomError(404, 'User not found', 'USER_NOT_FOUND')
    }
    await AuthRepo.updateRefreshToken({ userId: user.id, refreshToken })
    return { refreshToken, user }
  },
}
