import { FastifyReply, FastifyRequest } from 'fastify'
import { documentService } from './documents.service'
import { VDocument } from './documents.validator'

export const documentController = {
  create: async (request: FastifyRequest, reply: FastifyReply) => {
    const document = await documentService.create(
      request.params as VDocument.organizationId,
      request.body as VDocument.create,
    )
    return reply.status(201).send({
      success: true,
      message: 'document uploaded successfully',
      data: { document },
    })
  },
  update: (request: FastifyRequest, reply: FastifyReply) => {},
  query: (request: FastifyRequest, reply: FastifyReply) => {},
  getById: (request: FastifyRequest, reply: FastifyReply) => {},
  delete: (request: FastifyRequest, reply: FastifyReply) => {},
}
