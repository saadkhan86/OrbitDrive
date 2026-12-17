type UserIdOrToken =
  | { userId: string; hashToken?: never }
  | { hashToken: string; userId?: never }

export type RedisCacheMap = {
  'email-verification': UserIdOrToken
  'password-reset': UserIdOrToken
  'organization-invitation': { inviteId: string; email: string; token: string }
  user: {
    id: string
    name: string
    email: string
  }
}

export type RedisCacheKey = keyof RedisCacheMap
