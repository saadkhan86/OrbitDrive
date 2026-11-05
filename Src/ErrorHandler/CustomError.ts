const DEFAULT_ERROR = {
  message: 'Internal server error',
  code: 'INTERNAL_SERVER_ERROR',
} as const

const HTTP_ERROR_DEFAULTS = {
  400: { message: 'Bad request', code: 'BAD_REQUEST' },
  401: { message: 'Unauthorized', code: 'UNAUTHORIZED' },
  403: { message: 'Forbidden', code: 'FORBIDDEN' },
  404: { message: 'Resource not found', code: 'NOT_FOUND' },
  409: { message: 'Conflict', code: 'CONFLICT' },
  422: { message: 'Unprocessable entity', code: 'UNPROCESSABLE_ENTITY' },
  429: { message: 'Too many requests', code: 'TOO_MANY_REQUESTS' },
  500: DEFAULT_ERROR,
  502: { message: 'Bad gateway', code: 'BAD_GATEWAY' },
  503: { message: 'Service unavailable', code: 'SERVICE_UNAVAILABLE' },
} as const

type HttpStatusCode = keyof typeof HTTP_ERROR_DEFAULTS

export class CustomError extends Error {
  statusCode: HttpStatusCode
  message: string
  code: string

  constructor(statusCode: HttpStatusCode, message?: string, code?: string) {
    const defaults = HTTP_ERROR_DEFAULTS[statusCode] ?? DEFAULT_ERROR
    const finalMessage = message || defaults.message
    const finalCode = code || defaults.code

    super(finalMessage)
    this.statusCode = statusCode
    this.message = finalMessage
    this.code = finalCode
    Error.captureStackTrace(this, this.constructor)
  }
}
