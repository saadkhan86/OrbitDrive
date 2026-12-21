import {
  foreignKey,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

import { organizations } from './organization.Schema'
import { clients } from './clients.Schema'
import { organization_members } from './organization_members.Schema'
import { sql } from 'drizzle-orm'

export const dealStageEnum = pgEnum('deal_stage', [
  'lead',
  'qualified',
  'proposal',
  'negotiation',
  'won',
  'lost',
])

export const deals = pgTable(
  'deals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, {
        onDelete: 'cascade',
      }),
    assignedTo: uuid('assigned_to').default(sql`null`),
    clientId: uuid('client_id').notNull(),
    title: varchar('title', { length: 150 }).notNull(),
    value: numeric('value', {
      precision: 12,
      scale: 2,
    }).notNull(),
    currency: varchar('currency', {
      length: 3,
    })
      .notNull()
      .default('USD'),
    stage: dealStageEnum('stage').notNull().default('lead'),
    expectedCloseDate: timestamp('expected_close_date', {
      withTimezone: true,
    }),
    description: text('description'),
    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow(),
    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow(),
  },
  (table) => [
    unique('deals_id_org_unique').on(table.id, table.organizationId),
    foreignKey({
      columns: [table.clientId, table.organizationId],
      foreignColumns: [clients.id, clients.organizationId],
      name: 'deals_client_org_fk',
    }).onDelete('restrict'),
    foreignKey({
      columns: [table.organizationId, table.assignedTo],
      foreignColumns: [
        organization_members.organizationId,
        organization_members.userId,
      ],
      name: 'deals_assigned_usr_org_id_fk',
    }).onDelete('restrict'),
  ],
)
