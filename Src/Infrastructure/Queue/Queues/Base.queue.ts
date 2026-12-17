import type { JobsOptions, Queue } from 'bullmq'
import queueConfig from '../Config/queue.config.js'
import type { QueueType } from '../Types/queue.types.js'

export abstract class BaseQueue {
  protected readonly queuePromise: Promise<Queue>
  constructor(name: QueueType, defaultOptions?: JobsOptions) {
    this.queuePromise = queueConfig.create(name, defaultOptions)
  }
  public async getQueue(): Promise<Queue> {
    return this.queuePromise
  }
}
