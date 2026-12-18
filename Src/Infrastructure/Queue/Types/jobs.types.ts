export type EmailJobData = {
  'email-verification-job': {
    email: string
    name: string
    token: string
    expiresIn?: number
  }
  'password-reset-job': {
    email: string
    name: string
    token: string
    expiresIn?: number
  }
  'user-welcome-job': {
    email: string
    name: string
  }
  'organization-invitation-job': {
    email: string
    name: string
    token: string
    role: string
    expiresIn?: number
  }
  'deleted-organization-job': {
    name: string
  }
}
export type InviteExpiryJobData = {
  'expire-invite-job': {
    inviteId: string
  }
}

export type EmailJobName = keyof EmailJobData
export type InviteExpiryJobName = keyof InviteExpiryJobData
