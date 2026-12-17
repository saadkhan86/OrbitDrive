import type { Queue } from 'bullmq'
import QueueConfig from '../Config/queue.config.js'
import { queueTypes } from '../Types/queue.types.js'
import type { InviteExpiryJobData } from '../Types/jobs.types.js'

class InviteQueue {
  private readonly SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
  private readonly inviteQueue: Promise<Queue>

  constructor() {
    this.inviteQueue = QueueConfig.create(queueTypes.INVITE, {
      attempts: 3,
    })
  }

  public async getQueue(): Promise<Queue> {
    return this.inviteQueue
  }

  public async scheduleInviteExpiry(
    data: InviteExpiryJobData['expire-invite-job'],
  ) {
    const queue = await this.inviteQueue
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
    const queue = await this.inviteQueue
    const job = await queue.getJob(`expire-${data.inviteId}`)
    await job?.remove()
  }
}

export default new InviteQueue()
