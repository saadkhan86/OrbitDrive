import z from 'zod'

export const dashboardValidator = {
  organizationId: z.object({
    organizationId: z.uuid({ message: 'Invalid organization Id' }),
  }),
  revenueQuery: z
    .object({
      from: z.coerce.date().default(() => {
        const date = new Date()
        date.setDate(date.getDate() - 30)
        return date
      }),
      to: z.coerce.date().default(() => new Date()),
      stage: z.enum(['all', 'won', 'lost']).default('all'),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('month'),
    })
    .refine((data) => !data.from || !data.to || data.from <= data.to, {
      message: 'From date must be before or equal to To date',
      path: ['to'],
    }),

  revenueForecastQuery: z
    .object({
      from: z.coerce.date().default(() => new Date()),
      to: z.coerce.date().default(() => {
        const date = new Date()
        date.setDate(date.getDate() + 30)
        return date
      }),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('month'),
      limit: z.coerce
        .number()
        .nonnegative({ message: 'limit can not be nagative' })
        .default(5),
    })
    .refine((data) => !data.from || !data.to || data.from <= data.to, {
      message: 'From date must be before or equal to To date',
      path: ['to'],
    }),
  teamPerformanceQuery: z
    .object({
      from: z.coerce.date().default(() => {
        const date = new Date()
        date.setDate(date.getDate() - 30)
        return date
      }),
      to: z.coerce.date().default(() => new Date()),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('month'),
    })
    .refine((data) => data.to > new Date(), {
      message: 'End date cannot be in the future',
      path: ['to'],
    }),
}
export declare namespace VDashboard {
  type organizationId = z.infer<typeof dashboardValidator.organizationId>
  type revenueQuery = z.infer<typeof dashboardValidator.revenueQuery>
  type revenueForecastQuery = z.infer<
    typeof dashboardValidator.revenueForecastQuery
  >
  type teamPerformanceQuery = z.infer<
    typeof dashboardValidator.teamPerformanceQuery
  >
}
