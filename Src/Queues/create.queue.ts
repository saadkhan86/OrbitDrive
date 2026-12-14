import { Queue, type JobsOptions } from "bullmq";
import { redisConnection } from "../Config/redis.config.js";

const BASE_JOB_OPTIONS: JobsOptions = {
    attempts: 5,
    removeOnComplete: true,
    removeOnFail: 100,
    backoff: {
        type: "exponential",
        delay: 1000,
    },
};

export function createQueue(name: string, defaultOptions?: JobsOptions) {
    return new Queue(name, {
        connection: redisConnection,
        defaultJobOptions: {
            ...BASE_JOB_OPTIONS,
            ...defaultOptions,
        },
    });
}