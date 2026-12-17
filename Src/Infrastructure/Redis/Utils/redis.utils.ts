import { loadEnv } from '../../../Config/env.config'
import { redisCache } from '../Caching/redis.caching'
import type { RedisCacheKey, RedisCacheMap } from '../Types/redis.types'

export const redisTokenUtils = {
  set: <K extends RedisCacheKey>(
    type: K,
    key: string,
    payload: RedisCacheMap[K],
    ttlSeconds = loadEnv.TOKEN_EXPIRE_TIME * 60,
  ) => redisCache.set<RedisCacheMap[K]>(`${type}:${key}`, payload, ttlSeconds),

  get: <K extends RedisCacheKey>(type: K, key: string) =>
    redisCache.get<RedisCacheMap[K]>(`${type}:${key}`),

  delete: (type: RedisCacheKey, key: string) =>
    redisCache.delete(`${type}:${key}`),
}
