import { Queue } from 'bullmq'
import createQueue from '../Config/queue.config.js'
import type { QueueJobData, QueueJobName } from '../Types/jobs.types.js'
export class EmailQueue {
  private readonly emailQueue: Queue
  constructor() {
    this.emailQueue = createQueue.create('email')
  }
  public async addEmailJob<K extends QueueJobName>(
    name: K,
    data: QueueJobData[K],
  ) {
    return await this.emailQueue.add(name, data)
  }
}
