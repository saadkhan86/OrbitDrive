import { Worker } from 'bullmq'
import { and, eq } from 'drizzle-orm'
import WorkerConfig from '../Config/worker.config.js'
import { queueTypes } from '../Types/queue.types.js'
import inviteQueue from '../Queues/Invite.queue.js'
import { redisConnection } from '../../Redis/Config/redis.config.js'

import { loadEnv } from '../../../Config/env.config.js'
import { db } from '../../Database/config/database.config.js'
import { organization_invitations } from '../../Database/schemas/organization_invitation.Schema.js'

export const inviteWorker = new Worker(
  queueTypes.INVITE,
  async (job) => {
    console.log(
      `⏳ [RUNNING] Job ID: ${job.id} | Name: ${job.name} started processing`,
    )
    if (job.name === queueTypes.INVITE) {
      const { inviteId } = job.data
      await db
        .update(organization_invitations)
        .set({
          status: 'expired',
        })
        .where(
          and(
            eq(organization_invitations.id, inviteId),
            eq(organization_invitations.status, 'pending'),
          ),
        )
    }
  },
  {
    connection: redisConnection,
    concurrency: Number(loadEnv.INVITE_EXPIRE_CONCURRENCY),
  },
)
inviteQueue.getQueue().then((queue) => {
  WorkerConfig.setup(inviteWorker, queue, queueTypes.INVITE)
})
