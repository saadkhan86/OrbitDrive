import * as argon2 from 'argon2'
import { VAuth } from './auth.validator'
import AuthRepo from './Auth.repo'
import { CustomError } from '../../ErrorHandler/CustomError'
import { tokenUtils } from '../../Utils/Token/authToken.utils'
import UserRepo from '../User/User.repo'
import { randomInt } from 'node:crypto'
import EmailQueue from '../../Infrastructure/Queue/Queues/Email.queue'
import { redisTokenUtils } from '../../Infrastructure/Redis/Utils/redis.utils'

export const authService = {
  signup: async (body: VAuth.create) => {
    const isExist = await AuthRepo.findByEmail({ email: body.email })
    if (isExist && !isExist.isEmailVerified)
      throw new CustomError(
        409,
        'Email already exists but email verification is pending',
        'EMAIL_ALREADY_EXISTS',
      )
    if (isExist && isExist.isEmailVerified)
      throw new CustomError(409, 'Email already exists', 'EMAIL_ALREADY_EXISTS')
    const passwordHash = await argon2.hash(body.password)
    const otp = randomInt(100000, 1000000).toString()
    const hashedToken = await tokenUtils.hashToken(otp)
    const user = await AuthRepo.create({
      ...body,
      passwordHash,
    })
    if (!user)
      throw new CustomError(500, 'something went wrong', 'SOMETHING_WENT_WRONG')
    await EmailQueue.addEmailJob('email-verification-job', {
      email: user.email,
      name: user.fullName,
      token: otp,
    })
    await redisTokenUtils.set('email-verification', hashedToken, {
      userId: user.id,
    })
    await redisTokenUtils.set('email-verification', user.id, {
      hashToken: hashedToken,
    })
    return user
  },
  login: async (body: VAuth.login) => {
    const user = await AuthRepo.findByEmail({ email: body.email })
    if (!user)
      throw new CustomError(401, 'User does not exist', 'USER_NOT_FOUND')
    if (!user.isEmailVerified)
      throw new CustomError(
        403,
        'Email verification is pending.Verify your email first',
        'EMAIL_VERIFICATION_PENDING',
      )
    const isMatch = await argon2.verify(user.passwordHash, body.password)
    if (!isMatch)
      throw new CustomError(401, 'Invalid credentials', 'INVALID_CREDENTIALS')
    const refreshToken = await tokenUtils.generateToken()
    await AuthRepo.updateRefreshToken({
      userId: user.id,
      refreshToken,
    })
    return { refreshToken, user }
  },
  forgotPassword: async (body: VAuth.email) => {
    const user = await AuthRepo.findByEmail({ email: body.email })
    if (!user)
      throw new CustomError(
        404,
        'User not found associated with this email',
        'USER_NOT_FOUND',
      )
    if (!user.isEmailVerified)
      throw new CustomError(
        403,
        'User email is not verified',
        'EMAIL_NOT_VERIFIED',
      )
    const session = await redisTokenUtils.get('password-reset', user.id)
    if (session) {
      throw new CustomError(
        400,
        'OTP already sent! check your inbox',
        'ALREADY_SENT',
      )
    }
    const otp = randomInt(100000, 1000000).toString()
    const hashedToken = await tokenUtils.hashToken(otp)
    await Promise.all([
      redisTokenUtils.set('password-reset', hashedToken, {
        userId: user.id,
      }),
      redisTokenUtils.set('password-reset', user.id, {
        hashToken: hashedToken,
      }),
      EmailQueue.addEmailJob('password-reset-job', {
        email: user.email,
        name: user.fullName,
        token: otp,
      }),
    ])
    return true
  },
  resetPassword: async (body: VAuth.passwordReset) => {
    const hashedToken = await tokenUtils.hashToken(body.token)
    const session = await redisTokenUtils.get('password-reset', hashedToken)
    if (!session || !session.userId) {
      throw new CustomError(500, 'request a new OTP', 'SERVER_ERROR')
    }
    await Promise.all([
      redisTokenUtils.delete('password-reset', body.token),
      redisTokenUtils.delete('password-reset', session.userId),
    ])
    const passwordHash = await argon2.hash(body.password)
    await UserRepo.update({
      userId: session.userId,
      password: passwordHash,
    })
    return true
  },
  refresh: async (param: VAuth.refreshToken) => {
    const user = await AuthRepo.findByRefreshToken({
      refreshToken: param.refreshToken,
    })
    if (!user)
      throw new CustomError(400, 'Invalid Token! try to login', 'INVALID_TOKEN')
    const refreshToken = await tokenUtils.generateToken()
    await AuthRepo.updateRefreshToken({
      refreshToken,
      userId: user.id,
    })
    return { refreshToken, userId: user.id }
  },
}
