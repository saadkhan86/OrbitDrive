import { FastifyReply, FastifyRequest } from 'fastify'
import UserRepo from '../../../Modules/User/User.repo'
import { CustomError } from '../../../ErrorHandler/CustomError'
export const authenticate = {
  user: async (request: FastifyRequest, reply: FastifyReply) => {
    const payload = await request.jwtVerify<{ userId: string }>()
    const user = await UserRepo.findById({ userId: payload.userId })
    if (!user || !user.isEmailVerified) {
      throw new CustomError(404)
    }
    if (!user.refreshToken) {
      throw new CustomError(401)
    }
    request.user = {
      userId: user.id,
      email: user.email,
      type: 'access',
    }
  },
}
