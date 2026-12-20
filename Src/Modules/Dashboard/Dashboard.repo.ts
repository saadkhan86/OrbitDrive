import { count, eq, sql } from 'drizzle-orm'
import { db } from '../../Infrastructure/Database/config/database.config'
import { clients } from '../../Infrastructure/Database/schemas/clients.Schema'
import { VDashboard } from './dashboard.validator'
import { deals } from '../../Infrastructure/Database/schemas/deals.Schema'
import { tasks } from '../../Infrastructure/Database/schemas/tasks.Schema'
import { organization_members } from '../../Infrastructure/Database/schemas/organization_members.Schema'

class DashboardRepo {
  public async clientsStats(data: VDashboard.organizationId) {
    //     'active',
    //   'inactive',
    //   'prospect',
    //   'customer',
    //   'lead',
    //   'vip',
    return (
      await db
        .select({
          total: sql<number>`Count(*)::int`,
          active: sql<number>`Count(*) FILTER (WHERE ${clients.status} = 'active')::int`,
          inactive: sql<number>`Count(*) FILTER (WHERE ${clients.status} = 'inactive')::int`,
          prospect: sql<number>`Count(*) FILTER (WHERE ${clients.status} = 'prospect')::int`,
          customer: sql<number>`Count(*) FILTER (WHERE ${clients.status} = 'customer')::int`,
          lead: sql<number>`Count(*) FILTER (WHERE ${clients.status} = 'lead')::int`,
          vip: sql<number>`Count(*) FILTER (WHERE ${clients.status} = 'vip')::int`,
        })
        .from(clients)
        .where(eq(clients.organizationId, data.organizationId))
    )[0]
  }
  public async dealsStats(data: VDashboard.organizationId) {
    //     'lead',
    //   'qualified',
    //   'proposal',
    //   'negotiation',
    //   'won',
    //   'lost',
    return (
      await db
        .select({
          total: sql<number>`Count(*)::int`,
          open: sql<number>`Count(*) FILTER (WHERE ${deals.stage} NOT IN ('won','lost'))::int`,
          lead: sql<number>`Count(*) FILTER (WHERE ${deals.stage} = 'lead')::int`,
          qualified: sql<number>`Count(*) FILTER (WHERE ${deals.stage} = 'qualified')::int`,
          proposal: sql<number>`Count(*) FILTER (WHERE ${deals.stage} = 'proposal')::int`,
          negotiation: sql<number>`Count(*) FILTER (WHERE ${deals.stage} = 'negotiation')::int`,
          won: sql<number>`Count(*) FILTER (WHERE ${deals.stage} = 'won')::int`,
          lost: sql<number>`Count(*) FILTER (WHERE ${deals.stage} = 'lost')::int`,
          pipelineValue: sql<number>`SUM(${deals.value}) FILTER (WHERE ${deals.stage} NOT IN ('won','lost'))::int`,
        })
        .from(deals)
        .where(eq(deals.organizationId, data.organizationId))
    )[0]
  }
  public async tasksStatsByStatus(data: VDashboard.organizationId) {
    // 'todo',
    //   'in_progress',
    //   'completed',
    //   'cancelled',
    return (
      await db
        .select({
          total: count(),
          todo: sql<number>`Count(*) FILTER (WHERE ${tasks.status} = 'todo')::int`,
          inProgress: sql<number>`Count(*) FILTER (WHERE ${tasks.status} = 'in_progress')::int`,
          completed: sql<number>`Count(*) FILTER (WHERE ${tasks.status} = 'completed')::int`,
          cancelled: sql<number>`Count(*) FILTER (WHERE ${tasks.status} = 'cancelled')::int`,
          overdue: sql<number>`Count(*) FILTER (WHERE ${tasks.dueDate} < NOW() AND ${tasks.status} NOT IN ('completed','cancelled'))::int`,
          upcomming: sql<number>`Count(*) FILTER (WHERE ${tasks.dueDate} > NOW() AND ${tasks.status} NOT IN ('completed','cancelled'))::int`,
        })
        .from(tasks)
        .where(eq(tasks.organizationId, data.organizationId))
    )[0]
  }
  public async tasksStatsByPriority(data: VDashboard.organizationId) {
    // 'low',
    //   'medium',
    //   'high',
    //   'urgent',
    return (
      await db
        .select({
          total: count(),
          low: sql<number>`Count(*) FILTER (WHERE ${tasks.priority} = 'low')::int`,
          medium: sql<number>`Count(*) FILTER (WHERE ${tasks.priority} = 'medium')::int`,
          high: sql<number>`Count(*) FILTER (WHERE ${tasks.priority} = 'high')::int`,
          urgent: sql<number>`Count(*) FILTER (WHERE ${tasks.priority} = 'urgent')::int`,
        })
        .from(tasks)
        .where(eq(tasks.organizationId, data.organizationId))
    )[0]
  }
  // public async recentActivities(data: VDashboard.organizationId) {
  //   return await db.select({
  //   })
  // }
  public async memebersStats(data: VDashboard.organizationId) {
    //   'owner',
    // 'admin',
    // 'member',
    // 'viewer',
    return (
      await db
        .select({
          total: count(),
          owner: sql<number>`Count(*) FILTER (WHERE ${organization_members.role} = 'owner')::int`,
          admins: sql<number>`Count(*) FILTER (WHERE ${organization_members.role} = 'admin')::int`,
          members: sql<number>`Count(*) FILTER (WHERE ${organization_members.role} = 'member')::int`,
          viewers: sql<number>`Count(*) FILTER (WHERE ${organization_members.role} = 'viewer')::int`,
        })
        .from(organization_members)
        .where(eq(organization_members.organizationId, data.organizationId))
    )[0]
  }
}
export default new DashboardRepo()
