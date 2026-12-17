import { Worker } from 'bullmq'
import emailQueue from '../Queues/Email.queue'
import { queueTypes } from '../Types/queue.types'
import workerConfig from '../Config/worker.config'
import type { EmailJobData, EmailJobName } from '../Types/jobs.types'
import { emailService } from '../../../Modules/Email/email.service'
import { redisConnection } from '../../Redis/Config/redis.config'
import { loadEnv } from '../../../Config/env.config'

type EmailJobPayload = EmailJobData[EmailJobName]

export const emailWorker = new Worker<EmailJobPayload, void, EmailJobName>(
  queueTypes.EMAIL,
  async (job) => {
    console.log(
      `⏳ [RUNNING] Job ID: ${job.id} | Name: ${job.name} started processing`,
    )

    switch (job.name) {
      case 'email-verification-job':
        await emailService.sendEmailVerificationEmail(
          job.data as EmailJobData['email-verification-job'],
        )
        break
      case 'password-reset-job':
        await emailService.sendPasswordResetEmail(
          job.data as EmailJobData['password-reset-job'],
        )
        break
      case 'organization-invitation-job':
        await emailService.sendOrganizationInvitationEmail(
          job.data as EmailJobData['organization-invitation-job'],
        )
        break
      case 'user-welcome-job':
        await emailService.sendWelcomeEmail(
          job.data as EmailJobData['user-welcome-job'],
        )
        break
      default: {
        const exhaustiveCheck: never = job.name
        throw new Error(`Unknown email job: ${exhaustiveCheck}`)
      }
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

emailQueue.getQueue().then((queue) => {
  workerConfig.setup(
    emailWorker as Worker<any, any, string>,
    queue,
    queueTypes.EMAIL,
  )
})
