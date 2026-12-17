// Queues/invite.queue.ts
import { BaseQueue } from './Base.queue.js'
import { queueTypes } from '../Types/queue.types.js'
import type { InviteExpiryJobData } from '../Types/jobs.types.js'

class InviteQueue extends BaseQueue {
  private readonly SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
  constructor() {
    super(queueTypes.INVITE, { attempts: 3 })
  }
  public async scheduleInviteExpiry(
    data: InviteExpiryJobData['expire-invite-job'],
  ) {
    const queue = await this.getQueue()
    return await queue.add(
      queueTypes.INVITE,
      { ...data },
      {
        delay: this.SEVEN_DAYS_MS,
        jobId: `expire-${data.inviteId}`,
      },
    )
  }
  public async cancelInviteExpiry(
    data: InviteExpiryJobData['expire-invite-job'],
  ) {
    const queue = await this.getQueue()
    const job = await queue.getJob(`expire-${data.inviteId}`)
    await job?.remove()
  }
}

export default new InviteQueue()
