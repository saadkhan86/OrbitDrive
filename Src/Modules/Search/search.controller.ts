import { FastifyReply, FastifyRequest } from 'fastify'
import { searchService } from './search.service'
import { VSearchQuery } from './search.validator'

export const searchController = {
  query: async (request: FastifyRequest, reply: FastifyReply) => {
    const search = await searchService.query({
      ...(request.params as VSearchQuery.organizationId),
      ...(request.query as VSearchQuery.query),
    })
    reply
      .status(200)
      .send({
        success: true,
        message: 'Search results fetched successfully',
        result: { search },
      })
  },
}
