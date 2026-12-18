import rateLimit from '@fastify/rate-limit'
import { FastifyInstance } from 'fastify'

export const rateLimitConfig = async (app: FastifyInstance) => {
  app.register(rateLimit, {
    global: true,
    max: 100,
    timeWindow: '1 minute',
  })
}
