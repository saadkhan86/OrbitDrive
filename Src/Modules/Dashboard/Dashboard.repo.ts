import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lt,
  lte,
  notInArray,
  SQL,
  sql,
} from 'drizzle-orm'
import { db } from '../../Infrastructure/Database/config/database.config'
import { clients } from '../../Infrastructure/Database/schemas/clients.Schema'
import { VDashboard } from './dashboard.validator'
import { deals } from '../../Infrastructure/Database/schemas/deals.Schema'
import { tasks } from '../../Infrastructure/Database/schemas/tasks.Schema'
import { organization_members } from '../../Infrastructure/Database/schemas/organization_members.Schema'
import taskRefColumns from '../Task/task.refrence'
import userRefColumns from '../User/user.reference'
import clientRefColumns from '../Client/client.refrence'
import dealRefColumns from '../Deal/deal.refrence'
import { activities } from '../../Infrastructure/Database/schemas/activity.Schema'
import { users } from '../../Infrastructure/Database/schemas/users.Schema'
import activityRefColumns from '../Activity/activity.refrence'
import { openStages, stageProbability } from './dashboard.types'

class DashboardRepo {
  public async membersStats(data: VDashboard.organizationId) {
    return (
      await db
        .select({
          total: count(),
          owner: sql<number>`COUNT(*) FILTER (WHERE ${organization_members.role} = 'owner')::int`,
          admins: sql<number>`COUNT(*) FILTER (WHERE ${organization_members.role} = 'admin')::int`,
          members: sql<number>`COUNT(*) FILTER (WHERE ${organization_members.role} = 'member')::int`,
          viewers: sql<number>`COUNT(*) FILTER (WHERE ${organization_members.role} = 'viewer')::int`,
        })
        .from(organization_members)
        .where(eq(organization_members.organizationId, data.organizationId))
    )[0]
  }
  public async clientsStats(data: VDashboard.organizationId) {
    return (
      await db
        .select({
          total: sql<number>`COUNT(*)::int`,
          active: sql<number>`COUNT(*) FILTER (WHERE ${clients.status} = 'active')::int`,
          inactive: sql<number>`COUNT(*) FILTER (WHERE ${clients.status} = 'inactive')::int`,
          prospect: sql<number>`COUNT(*) FILTER (WHERE ${clients.status} = 'prospect')::int`,
          customer: sql<number>`COUNT(*) FILTER (WHERE ${clients.status} = 'customer')::int`,
          lead: sql<number>`COUNT(*) FILTER (WHERE ${clients.status} = 'lead')::int`,
          vip: sql<number>`COUNT(*) FILTER (WHERE ${clients.status} = 'vip')::int`,
        })
        .from(clients)
        .where(eq(clients.organizationId, data.organizationId))
    )[0]
  }
  public async dealsStats(data: VDashboard.organizationId) {
    return (
      await db
        .select({
          total: sql<number>`COUNT(*)::int`,
          open: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} NOT IN ('won', 'lost'))::int`,
          lead: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'lead')::int`,
          qualified: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'qualified')::int`,
          proposal: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'proposal')::int`,
          negotiation: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'negotiation')::int`,
          won: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'won')::int`,
          lost: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'lost')::int`,
          pipelineValue: sql<number>`SUM(${deals.value}) FILTER (WHERE ${deals.stage} NOT IN ('won', 'lost'))::int`,
        })
        .from(deals)
        .where(eq(deals.organizationId, data.organizationId))
    )[0]
  }
  public async activitiesStats(data: VDashboard.organizationId) {
    return (
      await db
        .select({
          total: sql<number>`COUNT(*)::int`,
          calls: sql<number>`COUNT(*) FILTER (WHERE ${activities.type} = 'call')::int`,
          emails: sql<number>`COUNT(*) FILTER (WHERE ${activities.type} = 'email')::int`,
          meetings: sql<number>`COUNT(*) FILTER (WHERE ${activities.type} = 'meeting')::int`,
          notes: sql<number>`COUNT(*) FILTER (WHERE ${activities.type} = 'note')::int`,
        })
        .from(activities)
        .where(eq(activities.organizationId, data.organizationId))
    )[0]
  }
  public async tasksStatsByStatus(data: VDashboard.organizationId) {
    return (
      await db
        .select({
          total: sql<number>`COUNT(*)::int`,
          todo: sql<number>`COUNT(*) FILTER (WHERE ${tasks.status} = 'todo')::int`,
          inProgress: sql<number>`COUNT(*) FILTER (WHERE ${tasks.status} = 'in_progress')::int`,
          completed: sql<number>`COUNT(*) FILTER (WHERE ${tasks.status} = 'completed')::int`,
          cancelled: sql<number>`COUNT(*) FILTER (WHERE ${tasks.status} = 'cancelled')::int`,
          overdue: sql<number>`COUNT(*) FILTER (WHERE ${tasks.dueDate} < NOW() AND ${tasks.status} NOT IN ('completed', 'cancelled'))::int`,
          upcoming: sql<number>`COUNT(*) FILTER (WHERE ${tasks.dueDate} > NOW() AND ${tasks.status} NOT IN ('completed', 'cancelled'))::int`,
        })
        .from(tasks)
        .where(eq(tasks.organizationId, data.organizationId))
    )[0]
  }
  public async tasksStatsByPriority(data: VDashboard.organizationId) {
    return (
      await db
        .select({
          total: count(),
          low: sql<number>`COUNT(*) FILTER (WHERE ${tasks.priority} = 'low')::int`,
          medium: sql<number>`COUNT(*) FILTER (WHERE ${tasks.priority} = 'medium')::int`,
          high: sql<number>`COUNT(*) FILTER (WHERE ${tasks.priority} = 'high')::int`,
          urgent: sql<number>`COUNT(*) FILTER (WHERE ${tasks.priority} = 'urgent')::int`,
        })
        .from(tasks)
        .where(eq(tasks.organizationId, data.organizationId))
    )[0]
  }
  public async recentDeals(data: VDashboard.organizationId) {
    return await db
      .select({
        ...dealRefColumns,
        client: { ...clientRefColumns },
      })
      .from(deals)
      .leftJoin(clients, eq(deals.clientId, clients.id))
      .where(eq(deals.organizationId, data.organizationId))
      .orderBy(desc(deals.createdAt))
      .limit(5)
  }
  public async recentActivities(data: VDashboard.organizationId) {
    return await db
      .select({
        ...activityRefColumns,
        user: { ...userRefColumns },
        client: { ...clientRefColumns },
        deal: { ...dealRefColumns },
      })
      .from(activities)
      .leftJoin(users, eq(activities.userId, users.id))
      .leftJoin(clients, eq(activities.clientId, clients.id))
      .leftJoin(deals, eq(activities.dealId, deals.id))
      .where(eq(activities.organizationId, data.organizationId))
      .orderBy(desc(activities.createdAt))
      .limit(5)
  }
  public async upcommingTasks(data: VDashboard.organizationId) {
    return await db
      .select({
        ...taskRefColumns,
        assignedTo: { ...userRefColumns },
        client: { ...clientRefColumns },
        deal: { ...dealRefColumns },
      })
      .from(tasks)
      .leftJoin(users, eq(tasks.assignedTo, users.id))
      .leftJoin(clients, eq(tasks.clientId, clients.id))
      .leftJoin(deals, eq(tasks.dealId, deals.id))
      .where(
        and(
          eq(tasks.organizationId, data.organizationId),
          notInArray(tasks.status, ['completed', 'cancelled']),
          gte(tasks.dueDate, new Date()),
        ),
      )
      .orderBy(asc(tasks.dueDate))
      .limit(5)
  }
  public async revenueChart(
    data: VDashboard.organizationId & VDashboard.revenueQuery,
  ) {
    const conditions: SQL[] = [
      eq(deals.organizationId, data.organizationId),
      isNotNull(deals.actualCloseDate),
    ]
    const period = sql<string>`DATE_TRUNC(${sql.raw(`'${data.groupBy}'`)}, ${deals.actualCloseDate})`
    if (data.from) {
      conditions.push(gte(deals.actualCloseDate, new Date(data.from)))
    }
    if (data.to) {
      const endDate = new Date(data.to)
      endDate.setDate(endDate.getDate() + 1)
      conditions.push(lt(deals.actualCloseDate, endDate))
    }
    if (data.stage !== 'all') {
      conditions.push(eq(deals.stage, data.stage))
    }
    return await db
      .select({
        period: sql<Date>`TO_CHAR(${period}, 'YYYY-MM-DD')`,
        wonValue: sql<number>`COALESCE(SUM(${deals.value}) FILTER (WHERE ${deals.stage} = 'won'), 0)::float8`,
        lostValue: sql<number>`COALESCE(SUM(${deals.value}) FILTER (WHERE ${deals.stage} = 'lost'), 0)::float8`,
        wonDeals: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'won')::int`,
        lostDeals: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'lost')::int`,
      })
      .from(deals)
      .where(and(...conditions))
      .groupBy(period)
      .orderBy(period)
  }
  public async dealsForecastStats(
    data: VDashboard.revenueForecastQuery & VDashboard.organizationId,
  ) {
    const conditions = [
      eq(deals.organizationId, data.organizationId),
      inArray(deals.stage, openStages),
      gte(deals.expectedCloseDate, data.from),
      lte(deals.expectedCloseDate, data.to),
    ]
    const weightedRevenue = sql<number>`ROUND(COALESCE(SUM(
    ${deals.value} *
    CASE ${deals.stage}
      WHEN 'lead' THEN ${stageProbability.lead}::int
      WHEN 'qualified' THEN ${stageProbability.qualified}::int
      WHEN 'proposal' THEN ${stageProbability.proposal}::int
      WHEN 'negotiation' THEN ${stageProbability.negotiation}::int
      ELSE 0
    END / 100.0
  ), 0),2)`

    return (
      await db
        .select({
          expectedRevenue: sql<number>`COALESCE(SUM(${deals.value}), 0)`,
          weightedRevenue,
          upcomingDeals: sql<number>`COUNT(*)`,
          overdueDeals: sql<number>`COUNT(*) FILTER (
          WHERE ${deals.expectedCloseDate} < NOW()
        )`,
        })
        .from(deals)
        .where(and(...conditions))
    )[0]
  }
  public async dealsForecastChart(
    data: VDashboard.revenueForecastQuery & VDashboard.organizationId,
  ) {
    const conditions: SQL[] = [
      eq(deals.organizationId, data.organizationId),
      inArray(deals.stage, openStages),
      isNotNull(deals.expectedCloseDate),
      gte(deals.expectedCloseDate, data.from),
      lte(deals.expectedCloseDate, data.to),
    ]
    const period = sql<string>`DATE_TRUNC(${sql.raw(`'${data.groupBy}'`)},${deals.expectedCloseDate})::text`
    const weightedRevenue = sql<number>`ROUND(COALESCE(SUM(${deals.value} * 
        CASE ${deals.stage}
        WHEN 'lead' THEN ${stageProbability.lead}::int
        WHEN 'qualified' THEN ${stageProbability.qualified}::int
        WHEN 'proposal' THEN ${stageProbability.proposal}::int
        WHEN 'negotiation' THEN ${stageProbability.negotiation}::int
        ELSE 0
      END / 100.0
    ),0),2)`
    return await db
      .select({
        period,
        expectedRevenue: sql<number>`COALESCE(SUM(${deals.value}),0)`,
        weightedRevenue,
        expectedDeals: count(),
      })
      .from(deals)
      .where(and(...conditions))
      .groupBy(period)
      .orderBy(period)
  }
  public async dealsForecastByStage(
    data: VDashboard.organizationId & VDashboard.revenueForecastQuery,
  ) {
    const conditions: SQL[] = [
      eq(deals.organizationId, data.organizationId),
      inArray(deals.stage, openStages),
      isNotNull(deals.expectedCloseDate),
      gte(deals.expectedCloseDate, data.from),
      lte(deals.expectedCloseDate, data.to),
    ]
    return await db
      .select({
        stage: deals.stage,
        deals: count(),
        value: sql<number>`SUM(${deals.value})`,
      })
      .from(deals)
      .where(and(...conditions))
      .groupBy(deals.stage)
      .orderBy(deals.stage)
  }
  public async dealsUpcoming(
    data: VDashboard.organizationId & VDashboard.revenueForecastQuery,
  ) {
    const conditions: SQL[] = [
      eq(deals.organizationId, data.organizationId),
      inArray(deals.stage, openStages),
      isNotNull(deals.expectedCloseDate),
      gte(deals.expectedCloseDate, data.from),
      lte(deals.expectedCloseDate, data.to),
    ]
    return await db
      .select()
      .from(deals)
      .where(and(...conditions))
      .orderBy(asc(deals.expectedCloseDate))
      .limit(data.limit)
  }
  public async dealsOverdue(
    data: VDashboard.organizationId & VDashboard.revenueForecastQuery,
  ) {
    const conditions: SQL[] = [
      eq(deals.organizationId, data.organizationId),
      inArray(deals.stage, openStages),
      isNotNull(deals.expectedCloseDate),
      lt(deals.expectedCloseDate, new Date()),
    ]
    return await db
      .select()
      .from(deals)
      .where(and(...conditions))
      .orderBy(desc(deals.expectedCloseDate))
      .limit(data.limit)
  }
  public async teamPerformanceStats(data: VDashboard.organizationId) {
    return await db
      .select({
        totalMembers: sql<number>`COALESCE(COUNT(*), 0)::int`,
        totalDeals: sql<number>`COALESCE(COUNT(*) FILTER (WHERE ${deals.stage} = 'won'), 0)::float8`,
        wonDeals: sql<number>`COALESCE(SUM(${deals.value}) FILTER (WHERE ${deals.stage} = 'lost'), 0)::float8`,
        lostDeals: sql<number>`COUNT(*) FILTER (WHERE ${deals.stage} = 'won')::int`,
        openDeals: sql<number>`COALESCE(COUNT(*) FILTER (WHERE ${deals.stage} NOT IN ('won','lost')),0)::int`,
        completedDeals: sql<number>`COALESCE(COUNT(*) FILTER (WHERE ${deals.stage} IN ('won','lost')))`,
      })
      .from(deals)
      .where(eq(deals.organizationId, data.organizationId))
      .orderBy(desc(deals.createdAt))
      .limit(5)
  }
}

export default new DashboardRepo()
