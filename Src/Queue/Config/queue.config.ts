import { Queue, type JobsOptions } from 'bullmq'
import { redisConnection } from '../../Config/redis.config.js'
import { QueueName } from '../Types/queue.types.js'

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
  public create(name: QueueName, defaultOptions?: JobsOptions) {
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
