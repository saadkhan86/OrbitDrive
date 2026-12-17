import { BaseQueue } from './Base.queue.js'
import { queueTypes } from '../Types/queue.types.js'
import type { EmailJobData, EmailJobName } from '../Types/jobs.types.js'

class EmailQueue extends BaseQueue {
  constructor() {
    super(queueTypes.EMAIL)
  }

  public async addEmailJob<K extends EmailJobName>(
    name: K,
    data: EmailJobData[K],
  ) {
    const queue = await this.getQueue()
    return await queue.add(name, data)
  }
}

export default new EmailQueue()
