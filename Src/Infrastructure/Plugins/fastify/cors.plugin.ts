import cors from '@fastify/cors'
import type { FastifyInstance } from 'fastify'
import { loadEnv } from '../../../Config/env.config'

export async function corsPlugin(app: FastifyInstance) {
  await app.register(cors, {
    origin: loadEnv.APP_URL,
    credentials: true,
  })
}
