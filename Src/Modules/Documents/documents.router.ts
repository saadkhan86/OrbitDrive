import { FastifyInstance } from 'fastify'

export const documentRouter = async (app: FastifyInstance) => {
  app.post('/')
}
