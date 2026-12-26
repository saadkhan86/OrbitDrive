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
  revenue: async (request: FastifyRequest, reply: FastifyReply) => {
    const revenue = await dashboardService.revenue(
      request.params as VDashboard.organizationId,
      request.query as VDashboard.revenueQuery,
    )
    reply.status(200).send({
      success: true,
      message: 'Dashboard revenue retrieved successfully',
      data: { result: revenue },
    })
  },
  revenueForecast: async (request: FastifyRequest, reply: FastifyReply) => {
    const forecast = await dashboardService.revenueForecast(
      request.params as VDashboard.organizationId,
      request.query as VDashboard.revenueForecastQuery,
    )
    reply.status(200).send({
      success: true,
      message: 'Dashboard revenue forecast retrieved successfully',
      data: { result: forecast },
    })
  },
  teamPerformance: async (request: FastifyRequest, reply: FastifyReply) => {
    const data = await dashboardService.teamPerformance(
      request.params as VDashboard.organizationId,
      request.query as VDashboard.teamPerformanceQuery,
    )
    reply.status(200).send({
      success: true,
      message: 'Team performance retrieved successfully',
      data: { result: data },
    })
  },
}
