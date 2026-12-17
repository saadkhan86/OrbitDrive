import type { Queue, Worker } from 'bullmq'
import { QueueType } from '../Types/queue.types'
class WorkerConfig {
  public async setup(worker: Worker, queue: Queue, label: QueueType) {
    worker.on('ready', () => {
      console.log(
        `🟢 [${label}] Worker connected to Redis and listening for jobs...`,
      )
    })
    worker.on('completed', async (job) => {
      const durationMs =
        (job.finishedOn || Date.now()) - (job.processedOn || job.timestamp)
      const durationStr =
        durationMs < 1000
          ? `${durationMs}ms`
          : `${(durationMs / 1000).toFixed(2)}s`

      console.log(
        `✅ [${label}] Job ID: ${job.id} | Name: ${job.name} | Done in: ${durationStr}`,
      )
      const counts = await queue.getJobCounts('active', 'waiting', 'delayed')
      if (counts.active === 0 && counts.waiting === 0 && counts.delayed === 0) {
        console.log(`🎉 [${label}] Queue is clear!`)
      }
    })

    worker.on('failed', (job, err) => {
      console.error(
        `❌ [${label}] Job ID: ${job?.id} | Name: ${job?.name} | Error: ${err.message}`,
      )
    })

    worker.on('error', (err) => {
      console.error(`🚨 [${label}] Redis Error: ${err.message}`)
    })
  }
}
export default new WorkerConfig()
