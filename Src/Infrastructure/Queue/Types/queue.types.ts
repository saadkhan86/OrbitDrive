export const queueTypes = {
  EMAIL: 'email-queue',
  INVITE: 'invite-expiry-queue',
} as const

export type QueueType = (typeof queueTypes)[keyof typeof queueTypes]
