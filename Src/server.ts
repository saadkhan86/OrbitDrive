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
import { checkDatabaseConnection } from './Infrastructure/Database'
import { SocketServer } from './Infrastructure/Socket/server.socket'
export const startServer = async (app: FastifyInstance) => {
  await Promise.all([
    checkDatabaseConnection(),
    import('./Infrastructure/Queue/Workers/email.worker'),
    import('./Infrastructure/Queue/Workers/invite.worker'),
  ])
  try {
    await Promise.all([
      app.register(rateLimitPlugin),
      app.register(swaggerPlugin),
      app.register(corsPlugin),
      app.register(jwtPlugin),
    ])
    await app.register(responseTimeHook)
    app.setErrorHandler(GlobalErrorHandler)
    app.register(router, { prefix: '/api/v1' })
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
