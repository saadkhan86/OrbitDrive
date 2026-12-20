import { FastifyReply, FastifyRequest } from 'fastify'
import { dashboardService } from './dashboard.service'
import { VDashboard } from './dashboard.validator'

export const dashboardController = {
  overview: async (request: FastifyRequest, reply: FastifyReply) => {
    const overview = await dashboardService.overview(
      request.params as VDashboard.organizationId,
    )
    reply.status(200).send({
      success: true,
      message: 'Dashboard overview retrieved successfully',
      data: { result: overview },
    })
  },
}
