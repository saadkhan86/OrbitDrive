import { FastifyInstance } from 'fastify'
import { checkDatabaseConnection } from '../Database'
import { loadEnv } from './env.config'
export const startServer = async (app: FastifyInstance) => {
  await checkDatabaseConnection()
  await import('../Workers/email.worker')
  await import('../Workers/invite.worker')
  try {
    const port = await app.listen({
      port: loadEnv.PORT || 8080,
      host: '0.0.0.0',
    })
    console.log(`🚀 Server running on ${port}`)
  } catch (error: any) {
    console.log('Server crashed due to Error ' + error)
    process.exit(1)
  }
}
