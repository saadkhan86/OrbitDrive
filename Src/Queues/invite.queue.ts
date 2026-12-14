import { createQueue } from "./create.queue";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const inviteQueue = createQueue("invite-queue", {
    attempts: 3,
});

export function scheduleInviteExpiry(inviteId: string) {
    return inviteQueue.add(
        "expire-invite",
        { inviteId },
        {
            delay: SEVEN_DAYS_MS,
            jobId: `expire-${inviteId}`,
        },
    );
}

export async function cancelInviteExpiry(inviteId: string) {
    const job = await inviteQueue.getJob(`expire-${inviteId}`);
    await job?.remove();
}