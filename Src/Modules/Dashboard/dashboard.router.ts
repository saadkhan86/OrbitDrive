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
  //  {
  //   "success": true,
  //   "message": "Team performance retrieved successfully",
  //   "data": {
  //     "result": {
  //       "stats": {
  //         "totalMembers": 20,
  //         "activeMembers": 18,
  //         "totalDeals": 120,
  //         "completedDeals": 60,
  //         "wonDeals": 45,
  //         "lostDeals": 15,
  //         "openDeals": 60,
  //         "dealCompletionRate": 50,
  //         "winRate": 75,
  //         "totalTasks": 200,
  //         "completedTasks": 150,
  //         "pendingTasks": 30,
  //         "overdueTasks": 20,
  //         "taskCompletionRate": 75
  //       },
  //       "members": [
  //         {
  //           "userId": "uuid",
  //           "name": "John Doe",
  //           "email": "john@example.com",
  //           "avatar": null,
  //           "deals": {
  //             "assigned": 20,
  //             "completed": 12,
  //             "won": 9,
  //             "lost": 3,
  //             "open": 8,
  //             "completionRate": 60,
  //             "winRate": 75
  //           },
  //           "tasks": {
  //             "assigned": 20,
  //             "completed": 15,
  //             "pending": 3,
  //             "overdue": 2,
  //             "completionRate": 75
  //           }
  //         }
  //       ],
  //       "charts": {
  //         "dealsPerformance": [
  //           {
  //             "userId": "uuid",
  //             "name": "John Doe",
  //             "won": 9,
  //             "lost": 3,
  //             "open": 8
  //           }
  //         ],
  //         "tasksPerformance": [
  //           {
  //             "userId": "uuid",
  //             "name": "John Doe",
  //             "completed": 15,
  //             "pending": 3,
  //             "overdue": 2
  //           }
  //         ],
  //         "workloadDistribution": [
  //           {
  //             "userId": "uuid",
  //             "name": "John Doe",
  //             "assignedDeals": 20,
  //             "assignedTasks": 20,
  //             "totalWorkload": 40
  //           }
  //         ],
  //         "productivityTrend": [
  //           {
  //             "period": "2026-12-01",
  //             "completedDeals": 8,
  //             "completedTasks": 25
  //           },
  //           {
  //             "period": "2026-12-02",
  //             "completedDeals": 5,
  //             "completedTasks": 18
  //           }
  //         ]
  //       }
  //     }
  //   }
  // }
}
