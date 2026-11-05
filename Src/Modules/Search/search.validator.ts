import { z } from 'zod'

export const searchValidator = {
  organizationId: z.object({
    organizationId: z.string().length(36, { message: 'invalid length passed' }),
  }),
  query: z.object({
    search: z
      .string()
      .trim()
      .min(2, 'Search query must contain at least 2 characters')
      .max(100, 'Search query cannot exceed 100 characters'),

    limit: z.coerce.number().int().default(10),
    page: z.coerce.number().default(1),
    types: z
      .string()
      .optional()
      .transform((value) =>
        value
          ? [...new Set(value.split(',').map((type) => type.trim()))]
          : ['clients', 'deals', 'tasks'],
      )
      .pipe(z.array(z.enum(['clients', 'deals', 'tasks']))),
  }),
}

export declare namespace VSearchQuery {
  type query = z.infer<typeof searchValidator.query>
  type organizationId = z.infer<typeof searchValidator.organizationId>
}
