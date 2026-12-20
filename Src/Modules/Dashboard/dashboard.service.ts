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
      memebersStats,
      tasksStatsByPriority,
      tasksStatsByStatus,
    ] = await Promise.all([
      DashboardRepo.dealsStats(param),
      DashboardRepo.clientsStats(param),
      DashboardRepo.memebersStats(param),
      DashboardRepo.tasksStatsByPriority(param),
      DashboardRepo.tasksStatsByStatus(param),
    ])
    const overview: DashboardOverview = {
      dealsStats,
      clientsStats,
      memebersStats,
      tasksStatsByPriority,
      tasksStatsByStatus,
    }
    await redisCache.set(cacheKey, overview, 60)
    return { ...overview }
  },
}
