import { FastifyInstance } from 'fastify'
import { documentController } from './documents.controller'
import { documentValidator } from './documents.validator'

export const documentRouter = async (app: FastifyInstance) => {
  app.post(
    '/',
    {
      schema: {
        querystring: documentValidator.organizationId,
        body: documentValidator.create,
      },
    },
    documentController.create,
  )
  app.get('/', documentController.query)
  app.get('/:id', documentController.getById)
  app.put('/:id', documentController.update)
  app.delete('/:id', documentController.delete)
}
