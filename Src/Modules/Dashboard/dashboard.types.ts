import DashboardRepo from './Dashboard.repo'

export type DashboardTypes = {
  overView: {
    stats: {
      deals: Awaited<ReturnType<typeof DashboardRepo.dealsStats>>
      clients: Awaited<ReturnType<typeof DashboardRepo.clientsStats>>
      members: Awaited<ReturnType<typeof DashboardRepo.membersStats>>
      tasksByPriority: Awaited<
        ReturnType<typeof DashboardRepo.tasksStatsByPriority>
      >
      tasksByStatus: Awaited<
        ReturnType<typeof DashboardRepo.tasksStatsByStatus>
      >
      activities: Awaited<ReturnType<typeof DashboardRepo.activitiesStats>>
    }
    charts: {
      dealsByStage: {
        stage:
          | 'lead'
          | 'qualified'
          | 'proposal'
          | 'negotiation'
          | 'won'
          | 'lost'
        total: number
      }[]
      tasksByPriority: {
        priority: 'low' | 'medium' | 'high' | 'urgent'
        total: number
      }[]
      tasksByStatus: {
        status: 'todo' | 'in_progress' | 'completed' | 'cancelled'
        total: number
      }[]
      activitiesByType: {
        type: 'call' | 'email' | 'meeting' | 'note'
        total: number
      }[]
    }
    recentDeals: Awaited<ReturnType<typeof DashboardRepo.recentDeals>>
    recentActivities: Awaited<ReturnType<typeof DashboardRepo.recentActivities>>
    upcomingTasks: Awaited<ReturnType<typeof DashboardRepo.upcommingTasks>>
  }
  revenue: {
    stats: {
      totalWonValue: number
      totalLostValue: number
      totalWonDeals: number
      totalLostDeals: number
      averageWonDealsValue: number
      averageLostDealsValue: number
      winRate: number
    }
    chart: Awaited<ReturnType<typeof DashboardRepo.revenueChart>>
  }
  dealsForecastRevenue: {
    stats: Awaited<ReturnType<typeof DashboardRepo.dealsForecastStats>>
    chart: Awaited<ReturnType<typeof DashboardRepo.dealsForecastChart>>
    stageBreakDown: Awaited<
      ReturnType<typeof DashboardRepo.dealsForecastByStage>
    >
    upcomingDeals: Awaited<ReturnType<typeof DashboardRepo.dealsUpcoming>>
    overdueDeals: Awaited<ReturnType<typeof DashboardRepo.dealsOverdue>>
  }
  teamPerformance: {
    stats: {
      members: Awaited<ReturnType<typeof DashboardRepo.membersStats>>
      deals: Awaited<ReturnType<typeof DashboardRepo.dealsStats>>
      tasks: Awaited<ReturnType<typeof DashboardRepo.tasksStatsByStatus>>
    }
    members: (Awaited<ReturnType<typeof DashboardRepo.members>>[number] & {
      deals:
        | Awaited<ReturnType<typeof DashboardRepo.dealsPerformance>>[number]
        | null
      tasks:
        | Awaited<ReturnType<typeof DashboardRepo.tasksPerformance>>[number]
        | null
    })[]
    charts: {
      dealsPerformance: {
        id: Awaited<
          ReturnType<typeof DashboardRepo.members>
        >[number]['user']['id']
        name: Awaited<
          ReturnType<typeof DashboardRepo.members>
        >[number]['user']['fullName']
        won: number
        lost: number
        open: number
      }[]
      tasksPerformance: {
        id: Awaited<
          ReturnType<typeof DashboardRepo.members>
        >[number]['user']['id']
        name: Awaited<
          ReturnType<typeof DashboardRepo.members>
        >[number]['user']['fullName']
        completed: number
        pending: number
        overdue: number
      }[]
      workloadDistribution: {
        id: Awaited<
          ReturnType<typeof DashboardRepo.members>
        >[number]['user']['id']
        name: Awaited<
          ReturnType<typeof DashboardRepo.members>
        >[number]['user']['fullName']
        assignedDeals: number
        assignedTasks: number
        totalWorkload: number
      }[]
      dealsTrends: Awaited<
        ReturnType<typeof DashboardRepo.completedDealsTrends>
      >
      tasksTrends: Awaited<
        ReturnType<typeof DashboardRepo.completedTasksTrends>
      >
    }
  }
}

export const stageProbability = {
  lead: 10,
  qualified: 25,
  proposal: 50,
  negotiation: 75,
} as const
export const openStages = [
  'lead',
  'qualified',
  'proposal',
  'negotiation',
] as const
