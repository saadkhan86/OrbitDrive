import type { CursorTypes } from './cursor.types.js'
import { CustomError } from '../../ErrorHandler/CustomError.js'

export const cursorUtils = {
  encode: (payload: CursorTypes['CursorPayload']): string => {
    return Buffer.from(JSON.stringify(payload)).toString('base64url')
  },

  decode: (cursor?: string): CursorTypes['CursorPayload'] | null => {
    if (!cursor) return null
    try {
      const decoded = Buffer.from(cursor, 'base64url').toString('utf-8')
      const payload: unknown = JSON.parse(decoded)

      if (
        typeof payload !== 'object' ||
        payload === null ||
        !('createdAt' in payload) ||
        !('id' in payload) ||
        typeof payload.id !== 'string' ||
        typeof payload.createdAt !== 'string' ||
        Number.isNaN(Date.parse(payload.createdAt))
      ) {
        throw new Error()
      }

      return payload as CursorTypes['CursorPayload']
    } catch {
      throw new CustomError(400, 'Invalid cursor', 'INVALID_INPUT')
    }
  },
}
