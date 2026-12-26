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
  app.get(
    '/revenue/forecast',
    {
      schema: {
        summary: 'Dashboard Revenue Forecast',
        params: dashboardValidator.organizationId,
        querystring: dashboardValidator.revenueForecastQuery,
      },
    },
    dashboardController.revenueForecast,
  )
  app.get(
    '/team-performance',
    {
      schema: {
        summary: 'Team Progresss',
        params: dashboardValidator.organizationId,
        querystring: dashboardValidator.teamPerformanceQuery,
      },
    },
    dashboardController.teamPerformance,
  )
}
