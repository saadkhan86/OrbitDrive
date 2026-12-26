import { deals } from '../../Infrastructure/Database/schemas/deals.Schema'
import { redisCache } from '../../Infrastructure/Redis/Caching/redis.caching'
import DashboardRepo from './Dashboard.repo'
import { DashboardTypes } from './dashboard.types'
import { VDashboard } from './dashboard.validator'
export const dashboardService = {
  overview: async (param: VDashboard.organizationId) => {
    const cacheKey = `dashboard:overview:${param.organizationId}`
    const cachedData =
      await redisCache.get<DashboardTypes['overView']>(cacheKey)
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
    const overview: DashboardTypes['overView'] = {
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
  revenue: async (
    param: VDashboard.organizationId,
    query: VDashboard.revenueQuery,
  ) => {
    const chart: DashboardTypes['revenue']['chart'] =
      await DashboardRepo.revenueChart({ ...param, ...query })
    const totalWonValue = chart.reduce((sum, curr) => sum + curr.wonValue, 0)
    const totalLostValue = chart.reduce((sum, curr) => sum + curr.lostValue, 0)
    const totalWonDeals = chart.reduce((sum, curr) => sum + curr.wonDeals, 0)
    const totalLostDeals = chart.reduce((sum, curr) => sum + curr.lostDeals, 0)
    const totalDeals = totalWonDeals + totalLostDeals
    const averageWonDealsValue =
      totalWonDeals > 0 ? totalWonValue / totalWonDeals : 0
    const averageLostDealsValue =
      totalLostDeals > 0
        ? Number((totalLostValue / totalLostDeals).toFixed(3))
        : 0
    const winRate =
      totalDeals > 0 ? Number((totalWonDeals / totalDeals) * 100).toFixed(2) : 0
    const stats: DashboardTypes['revenue']['stats'] = {
      totalWonValue,
      totalLostValue,
      totalWonDeals,
      totalLostDeals,
      averageWonDealsValue,
      averageLostDealsValue,
      winRate: Number(winRate),
    }
    return { chart, stats } as DashboardTypes['revenue']
  },
  revenueForecast: async (
    param: VDashboard.organizationId,
    query: VDashboard.revenueForecastQuery,
  ) => {
    const filter = { ...param, ...query }
    const forecast: DashboardTypes['dealsForecastRevenue'] = {
      stats: await DashboardRepo.dealsForecastStats(filter),
      chart: await DashboardRepo.dealsForecastChart(filter),
      stageBreakDown: await DashboardRepo.dealsForecastByStage(filter),
      upcomingDeals: await DashboardRepo.dealsUpcoming(filter),
      overdueDeals: await DashboardRepo.dealsOverdue(filter),
    }
    return { ...forecast }
  },
  teamPerformance: async (
    param: VDashboard.organizationId,
    query: VDashboard.teamPerformanceQuery,
  ) => {
    const key = `teamPerformance:${param.organizationId}:${query.from}:${query.to}:${query.groupBy}`
    const cachedData =
      await redisCache.get<DashboardTypes['teamPerformance']>(key)
    if (cachedData) {
      return { ...cachedData }
    }
    const stats: DashboardTypes['teamPerformance']['stats'] = {
      members: await DashboardRepo.membersStats(param),
      deals: await DashboardRepo.dealsStats(param),
      tasks: await DashboardRepo.tasksStatsByStatus(param),
    }
    const members = await DashboardRepo.members(param)
    const tasksMap = await DashboardRepo.tasksPerformance(param).then(
      (tasks) => {
        return new Map(tasks.map((task) => [task.userId, task]))
      },
    )
    const dealsMap = await DashboardRepo.dealsPerformance(param).then(
      (deals) => {
        return new Map(deals.map((deal) => [deal.userId, deal]))
      },
    )
    const dealsTrends = await DashboardRepo.completedDealsTrends({
      ...query,
      ...param,
    })
    const tasksTrends = await DashboardRepo.completedTasksTrends({
      ...query,
      ...param,
    })
    const membersPerformance: DashboardTypes['teamPerformance']['members'] =
      members.map((member) => {
        return {
          ...member,
          deals: dealsMap.get(member.user.id) ?? null,
          tasks: tasksMap.get(member.user.id) ?? null,
        }
      })
    const performanceChart: DashboardTypes['teamPerformance']['charts'] = {
      dealsPerformance: members.map((member) => {
        return {
          id: member.user.id,
          name: member.user.fullName,
          won: Number(dealsMap.get(member.user.id)?.won ?? 0),
          lost: Number(dealsMap.get(member.user.id)?.lost ?? 0),
          open: Number(dealsMap.get(member.user.id)?.open ?? 0),
        }
      }),
      tasksPerformance: members.map((member) => {
        return {
          id: member.user.id,
          name: member.user.fullName,
          completed: Number(tasksMap.get(member.user.id)?.completed ?? 0),
          pending: Number(tasksMap.get(member.user.id)?.pending ?? 0),
          overdue: Number(tasksMap.get(member.user.id)?.overdue ?? 0),
        }
      }),
      workloadDistribution: members.map((member) => {
        return {
          id: member.user.id,
          name: member.user.fullName,
          assignedDeals: Number(dealsMap.get(member.user.id)?.assigned ?? 0),
          assignedTasks: Number(tasksMap.get(member.user.id)?.assigned ?? 0),
          totalWorkload: Number(
            (dealsMap.get(member.user.id)?.assigned ?? 0) +
              (tasksMap.get(member.user.id)?.assigned ?? 0),
          ),
        }
      }),
      dealsTrends,
      tasksTrends,
    }
    const teamPerformance: DashboardTypes['teamPerformance'] = {
      stats,
      members: membersPerformance,
      charts: performanceChart,
    }
    await redisCache.set(key, teamPerformance)
    return { ...teamPerformance }
  },
}
