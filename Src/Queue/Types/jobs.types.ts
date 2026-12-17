export type QueueJobData = {
  'email-verification': {
    email: string
    name: string
    token: string
  }
  'password-reset': {
    email: string
    name: string
    token: string
  }
  'user-welcome': {
    email: string
    name: string
  }
  'organization-invite': {
    inviteId: string
  }
}

export type QueueJobName = keyof QueueJobData
