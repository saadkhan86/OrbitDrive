import { ConnectionOptions } from "bullmq";
import Redis from "ioredis";
import { loadEnv } from "./env.config";
export const redisConnection: ConnectionOptions = {
  host: loadEnv.REDIS_HOST,
  port: Number(loadEnv.REDIS_PORT),
  maxRetriesPerRequest: null,
};

export const redis = new Redis(
  loadEnv.REDIS_PORT,
);
