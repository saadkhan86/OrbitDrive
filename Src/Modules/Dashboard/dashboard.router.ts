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
  /*
  {
  "success": true,
  "message": "Revenue forecast retrieved successfully",
  "data": {
    "result": {
      "stats": {
        "expectedRevenue": 2500000,
        "weightedRevenue": 1500000,
        "upcomingDeals": 12,
        "overdueDeals": 5
      },
      "chart": [
        {
          "period": "2027-01-01",
          "expectedRevenue": 2500000,
          "weightedRevenue": 1500000,
          "expectedDeals": 12
        }
      ],
      "stageBreakdown": [
        {
          "stage": "lead",
          "deals": 20,
          "value": 500000
        }
      ],
      "upcomingDeals": [],
      "overdueDeals": []
    }
  }
}
  */
}
