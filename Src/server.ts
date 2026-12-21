import { FastifyInstance } from 'fastify'
import { loadEnv } from './Config/env.config'
import { GlobalErrorHandler } from './ErrorHandler/GlobalErrorHandler'
import { router } from './Router/router'
import { shutdownServer } from './shutdown'
import {
  corsPlugin,
  jwtPlugin,
  rateLimitPlugin,
  swaggerPlugin,
} from './Infrastructure/Plugins/fastify/fastify.plugins'
import { responseTimeHook } from './Infrastructure/Plugins/hooks/responseTime.hook'
import { checkDatabaseConnection } from './Infrastructure/Database/config/database.config'
import { SocketServer } from './Infrastructure/Socket/server.socket'
import { emailWorker } from './Infrastructure/Queue/Workers/email.worker'
import { inviteWorker } from './Infrastructure/Queue/Workers/invite.worker'
export const startServer = async (app: FastifyInstance) => {
  try {
    await checkDatabaseConnection()
    await Promise.all([
      inviteWorker.waitUntilReady(),
      emailWorker.waitUntilReady(),
    ])
    await app.register(rateLimitPlugin)
    await app.register(swaggerPlugin)
    await app.register(corsPlugin)
    await app.register(jwtPlugin)
    await app.register(responseTimeHook)
    app.setErrorHandler(GlobalErrorHandler)
    await app.register(router, { prefix: '/api/v1' })
    SocketServer(app)
    const port = await app.listen({
      port: loadEnv.PORT || 8080,
      host: '0.0.0.0',
    })
    process.on('SIGINT', () => shutdownServer(app, 'SIGINT'))
    process.on('SIGTERM', () => shutdownServer(app, 'SIGTERM'))
    console.log(`🚀 Server running on ${port}`)
  } catch (error: any) {
    console.log('Server crashed due to Error ' + error)
    process.exit(1)
  }
}
