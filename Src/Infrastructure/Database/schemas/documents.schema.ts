import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  pgEnum,
  index,
} from 'drizzle-orm/pg-core'
import { organizations } from './organization.Schema'
import { users } from './users.Schema'

export const documentEntityEnum = pgEnum('document_entity', [
  'organization',
  'client',
  'deal',
  'task',
])

export const documents = pgTable(
  'documents',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 255 }).notNull(),
    url: text('url').notNull(),
    publicId: varchar('public_id', { length: 500 }).notNull(),
    mimeType: varchar('mime_type', { length: 100 }).notNull(),
    size: integer('size').notNull(),
    entityType: documentEntityEnum('entity_type').notNull(),
    entityId: uuid('entity_id'),
    uploadedBy: uuid('uploaded_by')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('documents_organization_id_idx').on(table.organizationId),
    index('documents_entity_idx').on(table.entityType, table.entityId),
    index('documents_uploaded_by_idx').on(table.uploadedBy),
    index('documents_created_at_idx').on(table.createdAt),
  ],
)