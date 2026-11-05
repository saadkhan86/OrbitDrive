import { and, count, desc, eq, getTableColumns, ilike } from 'drizzle-orm'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { organization_invitations } from '../../Infrastructure/Database/schemas/organization_invitation.Schema'
import { VOrganizationInvitation } from './organizationInvitation.validator'
import { users } from '../../Infrastructure/Database/schemas/users.Schema'
import { db } from '../../Infrastructure/Database/config/database.config'
import organizationInvitationRefColumns from './organizationInvitation.refrence'
import userRefColumns from '../User/user.reference'
class OrganizationInvitationRepo {
  public async create(
    tx: NodePgDatabase,
    data: typeof organization_invitations.$inferInsert,
  ) {
    return (
      await tx
        .insert(organization_invitations)
        .values({ ...data, acceptedAt: null })
        .returning()
    )[0]
  }
  public async getById(data: VOrganizationInvitation.invitationId) {
    return (
      await db
        .select({
          ...organizationInvitationRefColumns,
          createdBy: { ...userRefColumns },
        })
        .from(organization_invitations)
        .innerJoin(users, eq(organization_invitations.createdBy, users.id))
        .where(
          and(
            eq(organization_invitations.id, data.invitationId),
            eq(organization_invitations.organizationId, data.organizationId),
          ),
        )
        .limit(1)
    )[0]
  }
  public async query(
    data: VOrganizationInvitation.organizationId &
      VOrganizationInvitation.query,
  ) {
    const { page, limit } = data
    const _query = [
      eq(organization_invitations.organizationId, data.organizationId),
    ]
    if (data.role) {
      _query.push(eq(organization_invitations.role, data.role))
    }
    if (data.createdBy) {
      _query.push(eq(organization_invitations.createdBy, data.createdBy))
    }
    if (data.search) {
      _query.push(ilike(organization_invitations.email, `%${data.search}%`))
    }
    const [invitations, totalCount] = await Promise.all([
      db
        .select()
        .from(organization_invitations)
        .where(and(..._query))
        .orderBy(desc(organization_invitations.createdAt))
        .limit(limit)
        .offset((page - 1) * limit),
      db
        .select({ count: count() })
        .from(organization_invitations)
        .where(and(..._query)),
    ])
    return {
      invitations,
      count: totalCount[0]?.count || 0,
    }
  }
  public async getByTokenHash(data: VOrganizationInvitation.token) {
    return (
      await db
        .select()
        .from(organization_invitations)
        .where(eq(organization_invitations.tokenHash, data.token))
        .limit(1)
    )[0]
  }
  public async update(
    tx: NodePgDatabase,
    data: Partial<typeof organization_invitations.$inferInsert>,
  ) {
    let newData: Partial<typeof organization_invitations.$inferInsert> = {}
    if (data.createdBy) newData.createdBy = data.createdBy
    if (data.role) newData.role = data.role
    if (data.tokenHash) newData.tokenHash = data.tokenHash
    if (data.status) newData.status = data.status
    if (data.acceptedAt) newData.acceptedAt = data.acceptedAt || null
    if (data.expiresAt) newData.expiresAt = data.expiresAt
    return (
      await tx
        .update(organization_invitations)
        .set({
          ...newData,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(organization_invitations.id, data.id!),
            eq(organization_invitations.organizationId, data.organizationId!),
          ),
        )
        .returning()
    )[0]
  }
}

export default new OrganizationInvitationRepo()
