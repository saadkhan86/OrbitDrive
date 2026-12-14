import { Worker } from "bullmq";
import { db } from "../Database";
import { organization_invitations } from "../Database/schemas/organization_invitation.Schema";
import { and, eq } from "drizzle-orm";
import { redisConnection } from "../Config/redis.config";
import { attachWorkerEvents } from "./events.worker";
import { inviteQueue } from "../Queues/invite.queue";
import { loadEnv } from "../Config/env.config";

export const inviteWorker = new Worker("invite-queue", async (job) => {
    console.log(
        `⏳ [RUNNING] Job ID: ${job.id} | Name: ${job.name} started processing`,
    );
    if (job.name == "expire-invite") {
        const { inviteId } = job.data
        await db.update(organization_invitations).set({
            status: "expired"
        })
            .where(
                and(
                    eq(organization_invitations.id, inviteId),
                    eq(organization_invitations.status, "pending")
                )
            )
    }
},
    {
        connection: redisConnection,
        concurrency: Number(loadEnv.INVITE_EXPIRE_CONCURRENCY),
    }
)
attachWorkerEvents(inviteWorker, inviteQueue, "invite")