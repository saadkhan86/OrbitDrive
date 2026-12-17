import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  pgEnum,
  unique,
  index,
  jsonb,
} from 'drizzle-orm/pg-core'
import { UserTypes } from '../../../Modules/User/user.types'
export const authProviderEnum = pgEnum('auth_provider', ['password', 'google'])
export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    provider: authProviderEnum('provider').notNull().default('password'),
    pid: varchar('provider_user_id', { length: 255 }),
    fullName: varchar('full_name', { length: 50 })
      .notNull()
      .default('Orbit Drive User'),
    email: varchar('email', { length: 50 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    profile: jsonb('profile')
      .$type<UserTypes['UserProfile']>()
      .default({ avatar: null, bio: null }),
    isEmailVerified: boolean('is_email_verified').default(false).notNull(),
    refreshToken: varchar('refresh_token').default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    unique('provider_user_unique').on(table.provider, table.pid),
    index('user_createdAt_idx').on(table.id, table.createdAt),
  ],
)
