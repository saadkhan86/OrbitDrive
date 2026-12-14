import { redisCache } from '../Caching/redis.caching'
import { Constants } from '../Constants/constants'
import { RedisJobName } from '../Types/emailJob'

export const redisTokenUtils = {
  set: <T>(
    type: RedisJobName,
    key: string,
    payload: T,
    ttlSeconds = Constants.tokenExpireTime * 60,
  ) => redisCache.set<T>(`${type}:${key}`, payload, ttlSeconds),
  get: <T>(type: RedisJobName, key: string) =>
    redisCache.get<T>(`${type}:${key}`),
  delete: (type: RedisJobName, key: string) =>
    redisCache.delete(`${type}:${key}`),
}
