import { Worker } from "bullmq";
import { redisConnection } from "../Config/redis.config";
import { EmailService } from "../Services/Email.service";
import { loadEnv } from "../Config/env.config";
import { emailQueue } from "../Queues/email.queue";
import { attachWorkerEvents } from "./events.worker";

export const emailWorker = new Worker(
  "email",
  async (job) => {
    console.log(
      `⏳ [RUNNING] Job ID: ${job.id} | Name: ${job.name} started processing`,
    );
    switch (job.name) {
      case "verify-email":
        await EmailService.sendEmailVerificationEmail(
          job.data.email,
          job.data.verificationToken,
          job.data.expiresIn,
          job.data.fullName,
        );
        break;
      case "password-reset":
        await EmailService.sendPasswordResetEmail(
          job.data.email,
          job.data.verificationToken,
          job.data.expiresIn,
          job.data.fullName,
        );
        break;
      case "organization-invitation":
        await EmailService.sendOrganizationInvitationEmail(
          job.data.email,
          job.data.verificationToken,
          job.data.expiresIn,
          job.data.organizationName,
          job.data.role,
        );
        break;
      default:
        throw new Error(`Unknown email job: ${job.name}`);
    }
  },
  {
    connection: redisConnection,
    concurrency: Number(loadEnv.EMAIL_JOB_CONCURRENCY),
    lockDuration: 60000,
    limiter: {
      max: 14,
      duration: 1000
    }
  },
);
attachWorkerEvents(emailWorker, emailQueue, "email")