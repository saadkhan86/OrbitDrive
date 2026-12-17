import { Queue, type JobsOptions } from 'bullmq'
import { QueueType } from '../Types/queue.types.js'
import { redisConnection } from '../../Redis/Config/redis.config.js'

class QueueConfig {
  private readonly BASE_JOB_OPTIONS: JobsOptions = {
    attempts: 5,
    removeOnComplete: true,
    removeOnFail: 100,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  }
  public async create(name: QueueType, defaultOptions?: JobsOptions) {
    return new Queue(name, {
      connection: redisConnection,
      defaultJobOptions: {
        ...this.BASE_JOB_OPTIONS,
        ...defaultOptions,
      },
    })
  }
}
export default new QueueConfig()
