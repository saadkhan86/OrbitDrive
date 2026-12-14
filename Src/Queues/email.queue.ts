import type { EmailJobData, RedisJobName } from "../Types/emailJob.js";
import { createQueue } from "./create.queue.js";

export const emailQueue = createQueue("email");

export function addEmailJob<K extends RedisJobName>(
  name: K,
  data: EmailJobData[K],
) {
  return emailQueue.add(name, data);
}