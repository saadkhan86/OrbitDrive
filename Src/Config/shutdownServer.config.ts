import { FastifyInstance } from 'fastify'
import { emailWorker } from '../Workers/email.worker'
import { inviteWorker } from '../Workers/invite.worker'
import { redis } from './redis.config'

export const shutdownServer = async (
  server: FastifyInstance,
  signal: string,
) => {
  server.log.info(`Received ${signal}. Shutting down gracefully...`)
  try {
    await Promise.all([
      emailWorker.close(),
      inviteWorker.close(),
      server.close(),
    ])
    await redis.quit()
  } catch (err) {
    server.log.error(err)
  } finally {
    process.exit(0)
  }
}
