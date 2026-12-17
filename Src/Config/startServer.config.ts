import { FastifyInstance } from 'fastify'
import { checkDatabaseConnection } from '../Database'
import { loadEnv } from './env.config'
import { swaggerConfig } from './swagger.config'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import { ResponseTimeHook } from '../Hooks/responseTime.hook'
import { JWTPlugin } from '../Plugin/JWT.plugin'
import { GlobalErrorHandler } from '../ErrorHandler/GlobalErrorHandler'
import { SocketServer } from '../Socket/server.socket'
import { router } from '../Router/router'
import { shutdownServer } from './shutdownServer.config'

export const startServer = async (app: FastifyInstance) => {
  await checkDatabaseConnection()
  await import('../Infrastructure/Queue/Workers/email.worker')
  await import('../Infrastructure/Queue/Workers/invite.worker')
  try {
    swaggerConfig(app)
    app.register(cors, {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    })
    app.register(ResponseTimeHook)
    app.register(JWTPlugin)
    app.setErrorHandler(GlobalErrorHandler)
    app.register(router, { prefix: '/api/v1' })
    app.register(rateLimit, {
      global: true,
      max: 100,
      timeWindow: '1 minute',
    })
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
