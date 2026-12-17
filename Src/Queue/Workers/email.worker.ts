import { Worker } from 'bullmq'
import { emailService } from '../../Modules/Email/email.service'
import { loadEnv } from '../../Config/env.config'
import { redisConnection } from '../../Config/redis.config'
import { attachWorkerEvents } from './events.worker'

export const emailWorker = new Worker(
  'email',
  async (job) => {
    console.log(
      `⏳ [RUNNING] Job ID: ${job.id} | Name: ${job.name} started processing`,
    )
    switch (job.name) {
      case 'verify-email':
        await emailService.sendEmailVerificationEmail(job.data)
        break
      case 'password-reset':
        await emailService.sendPasswordResetEmail(job.data)
        break
      case 'organization-invitation':
        await emailService.sendOrganizationInvitationEmail(job.data)
        break
      default:
        throw new Error(`Unknown email job: ${job.name}`)
    }
  },
  {
    connection: redisConnection,
    concurrency: Number(loadEnv.EMAIL_JOB_CONCURRENCY),
    lockDuration: 60000,
    limiter: {
      max: 14,
      duration: 1000,
    },
  },
)
attachWorkerEvents(emailWorker, emailQueue, 'email')
