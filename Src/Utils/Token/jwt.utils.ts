import { FastifyInstance } from 'fastify'
import { JWTTypes } from './jwt.types'

export const jwtUtils = (app: FastifyInstance) => {
  return {
    generateAccessToken: (data: JWTTypes['AuthPayload']): string => {
      return app.jwt.sign(
        { userId: data.userId, type: 'access' },
        { expiresIn: '1d' },
      )
    },
    generateRefreshToken: (data: JWTTypes['AuthPayload']): string => {
      return app.jwt.sign(
        { userId: data.userId, type: 'refresh' },
        { expiresIn: '7d' },
      )
    },
  }
}
export type JWTUtils = ReturnType<typeof jwtUtils>
