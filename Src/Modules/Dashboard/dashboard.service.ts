import { redisCache } from '../../Infrastructure/Redis/Caching/redis.caching'
import DashboardRepo from './Dashboard.repo'
import { DashboardOverview } from './dashboard.types'
import { VDashboard } from './dashboard.validator'
export const dashboardService = {
  overview: async (param: VDashboard.organizationId) => {
    const cacheKey = `dashboard:overview:${param.organizationId}`
    const cachedData = await redisCache.get<DashboardOverview>(cacheKey)
    if (cachedData) {
      return { ...cachedData }
    }
    const [
      dealsStats,
      clientsStats,
      membersStats,
      tasksStatsByPriority,
      tasksStatsByStatus,
      activitiesStats,
      recentActivities,
      upcommingTasks,
      recentDeals,
    ] = await Promise.all([
      DashboardRepo.dealsStats(param),
      DashboardRepo.clientsStats(param),
      DashboardRepo.membersStats(param),
      DashboardRepo.tasksStatsByPriority(param),
      DashboardRepo.tasksStatsByStatus(param),
      DashboardRepo.activitiesStats(param),
      DashboardRepo.recentActivities(param),
      DashboardRepo.upcommingTasks(param),
      DashboardRepo.recentDeals(param),
    ])
    const overview: DashboardOverview = {
      stats: {
        deals: dealsStats,
        clients: clientsStats,
        members: membersStats,
        tasksByPriority: tasksStatsByPriority,
        tasksByStatus: tasksStatsByStatus,
        activities: activitiesStats,
      },
      charts: {
        dealsByStage: [
          { stage: 'lead', total: dealsStats?.lead ?? 0 },
          { stage: 'qualified', total: dealsStats?.qualified ?? 0 },
          { stage: 'proposal', total: dealsStats?.proposal ?? 0 },
          { stage: 'negotiation', total: dealsStats?.negotiation ?? 0 },
          { stage: 'won', total: dealsStats?.won ?? 0 },
          { stage: 'lost', total: dealsStats?.lost ?? 0 },
        ],
        tasksByPriority: [
          { priority: 'low', total: tasksStatsByPriority?.low ?? 0 },
          { priority: 'medium', total: tasksStatsByPriority?.medium ?? 0 },
          { priority: 'high', total: tasksStatsByPriority?.high ?? 0 },
          { priority: 'urgent', total: tasksStatsByPriority?.urgent ?? 0 },
        ],
        tasksByStatus: [
          { status: 'todo', total: tasksStatsByStatus?.todo ?? 0 },
          {
            status: 'in_progress',
            total: tasksStatsByStatus?.inProgress ?? 0,
          },
          { status: 'completed', total: tasksStatsByStatus?.completed ?? 0 },
          { status: 'cancelled', total: tasksStatsByStatus?.cancelled ?? 0 },
        ],
        activitiesByType: [
          { type: 'call', total: activitiesStats?.calls ?? 0 },
          { type: 'email', total: activitiesStats?.emails ?? 0 },
          { type: 'meeting', total: activitiesStats?.meetings ?? 0 },
          { type: 'note', total: activitiesStats?.notes ?? 0 },
        ],
      },
      recentDeals: recentDeals,
      recentActivities: recentActivities,
      upcomingTasks: upcommingTasks,
    }
    await redisCache.set(cacheKey, overview, 60)
    return { ...overview }
  },
}
