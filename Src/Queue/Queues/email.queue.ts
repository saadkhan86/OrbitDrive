import type { Queue } from 'bullmq'
import queueConfig from '../Config/queue.config.js'
import { queueTypes } from '../Types/queue.types.js'
import type { EmailJobData, EmailJobName } from '../Types/jobs.types.js'

class EmailQueue {
  private readonly emailQueue: Promise<Queue>
  constructor() {
    this.emailQueue = queueConfig.create(queueTypes.EMAIL)
  }
  public async getQueue(): Promise<Queue> {
    return this.emailQueue
  }
  public async addEmailJob<K extends EmailJobName>(
    name: K,
    data: EmailJobData[K],
  ) {
    const queue = await this.emailQueue
    return await queue.add(name, data)
  }
}

export default new EmailQueue()
