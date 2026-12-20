import DashboardRepo from './Dashboard.repo'

export type DashboardOverview = {
  dealsStats: Awaited<ReturnType<typeof DashboardRepo.dealsStats>>
  clientsStats: Awaited<ReturnType<typeof DashboardRepo.clientsStats>>
  memebersStats: Awaited<ReturnType<typeof DashboardRepo.memebersStats>>
  tasksStatsByPriority: Awaited<
    ReturnType<typeof DashboardRepo.tasksStatsByPriority>
  >
  tasksStatsByStatus: Awaited<
    ReturnType<typeof DashboardRepo.tasksStatsByStatus>
  >
}
