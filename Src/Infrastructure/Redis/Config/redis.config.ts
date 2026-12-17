import { ConnectionOptions } from 'bullmq'
import Redis from 'ioredis'
import { loadEnv } from '../../../Config/env.config'

export const redisConnection: ConnectionOptions = {
  host: loadEnv.REDIS_HOST,
  port: Number(loadEnv.REDIS_PORT),
  maxRetriesPerRequest: null,
}

export const redis = new Redis({
  host: loadEnv.REDIS_HOST,
  port: Number(loadEnv.REDIS_PORT),
})

redis.on('connect', () => {
  console.log('🟢 Redis connected')
})

redis.on('error', (err) => {
  console.error('🔴 Redis error:', err.message)
})
