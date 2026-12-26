import { FastifyInstance } from 'fastify'
import { documentController } from './documents.controller'

export const documentRouter = async (app: FastifyInstance) => {
  app.post('/', documentController.create)
  app.get('/', documentController.query)
  app.get('/:id', documentController.getById)
  app.put('/:id', documentController.update)
  app.delete('/:id', documentController.delete)
}
