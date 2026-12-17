import { CustomError } from '../../ErrorHandler/CustomError'
import { cursorUtils } from '../../Utils/Cursor/cursor.utils'
import AuditLogRepo from './AuditLog.repo'
import { VAuditLog } from './auditLog.validator'

export const auditLogService = {
  query: async (param: VAuditLog.organizationId, query: VAuditLog.query) => {
    const decodedCursor = cursorUtils.decode(query.cursor)
    const cursor = decodedCursor
      ? { id: decodedCursor.id, createdAt: new Date(decodedCursor.createdAt) }
      : null
    const auditLogs = await AuditLogRepo.query({ ...param, ...query, cursor })
    const hasNextPage = auditLogs.length > query.limit
    const data = auditLogs.slice(0, query.limit)
    const lastLog = data[data.length - 1]
    const nextCursor =
      hasNextPage && lastLog
        ? cursorUtils.encode({
            id: lastLog.id,
            createdAt: new Date(lastLog.createdAt).toISOString(),
          })
        : null
    return { data, pagination: { limit: query.limit, hasNextPage, nextCursor } }
  },
  findById: async (param: VAuditLog.auditLogId) => {
    const auditLog = await AuditLogRepo.findById(param)

    if (!auditLog) {
      throw new CustomError(404, 'Audit log not found', 'AUDIT_LOG_NOT_FOUND')
    }

    return auditLog
  },
}
