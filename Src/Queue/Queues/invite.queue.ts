import type { Queue } from 'bullmq'
import QueueConfig from '../Config/queue.config.js'

export class InviteQueue {
  private readonly SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000
  private readonly inviteQueue: Queue
  constructor() {
    this.inviteQueue = QueueConfig.create('invite-queue', {
      attempts: 3,
    })
  }
  public async scheduleInviteExpiry(inviteId: string) {
    return await this.inviteQueue.add(
      'expire-invite',
      { inviteId },
      {
        delay: this.SEVEN_DAYS_MS,
        jobId: `expire-${inviteId}`,
      },
    )
  }
  public async cancelInviteExpiry(inviteId: string) {
    const job = await this.inviteQueue.getJob(`expire-${inviteId}`)
    await job?.remove()
  }
}
