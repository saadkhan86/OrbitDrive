import { FastifyInstance } from 'fastify'
import { redis } from './Infrastructure/Redis/Config/redis.config'
import { emailWorker } from './Infrastructure/Queue/Workers/email.worker'
import { inviteWorker } from './Infrastructure/Queue/Workers/invite.worker'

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
