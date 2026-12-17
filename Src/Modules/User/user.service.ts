import * as argon2 from 'argon2'
import { VUser } from './user.validator'
import UserRepo from './User.repo'
import { redisCache } from '../../Infrastructure/Redis/Caching/redis.caching'
import { uploaderUtils } from '../../Infrastructure/Integration/Cloudinary/cloudinary.utils'
import { cursorUtils } from '../../Utils/Cursor/cursor.utils'
export const userService = {
  me: async (user: VUser.userId) => {
    let foundUser = await redisCache.get(user.userId)
    if (!foundUser) {
      foundUser = await UserRepo.findById({ userId: user.userId })
      if (foundUser) {
        await redisCache.set(user.userId, foundUser, 5 * 60)
      }
    }
    return foundUser
  },
  update: async (user: VUser.userId, body: VUser.update) => {
    if (body.password) {
      body.password = await argon2.hash(body.password)
    }
    if (body.profile?.avatar) {
      const url = await uploaderUtils.convertToUrl({
        userId: user.userId,
        image: body.profile.avatar,
      })
      body.profile.avatar = url || undefined
    }
    const updatedUser = await UserRepo.update({ ...body, userId: user.userId })
    await Promise.all([
      redisCache.delete(user.userId),
      redisCache.set(user.userId, updatedUser, 5 * 60),
    ])

    return updatedUser
  },
  logout: async (user: VUser.userId) => {
    await UserRepo.logout(user)
    await redisCache.delete(user.userId)
    return true
  },
  query: async (query: VUser.query) => {
    const decodedCursor = cursorUtils.decode(query.cursor)
    const cursor = decodedCursor
      ? { createdAt: new Date(decodedCursor.createdAt), id: decodedCursor.id }
      : null
    const users = await UserRepo.query({ ...query, cursor })
    const hasNextPage = users.length > query.limit
    const data = users.slice(0, query.limit)
    const lastUser = data[data.length - 1]
    const nextCursor =
      hasNextPage && lastUser
        ? cursorUtils.encode({
            createdAt: new Date(lastUser.createdAt).toISOString(),
            id: lastUser.id,
          })
        : null
    return { data, pagination: { limit: query.limit, hasNextPage, nextCursor } }
  },
}
