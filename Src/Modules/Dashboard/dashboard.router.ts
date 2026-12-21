import { FastifyInstance } from 'fastify'
import { dashboardController } from './dashboard.controller'
import { dashboardValidator } from './dashboard.validator'

export const dashboardRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['Dashboard'] }
  })
  app.get(
    '/overview',
    {
      schema: {
        summary: 'Dashboard Overview',
        params: dashboardValidator.organizationId,
      },
    },
    dashboardController.overview,
  )
  app.get(
    '/revenue',
    {
      schema: {
        summary: 'Dashboard Revenue',
        params: dashboardValidator.organizationId,
        querystring: dashboardValidator.revenueQuery,
      },
    },
    dashboardController.revenue,
  )
}
