import z from 'zod'

export const dashboardValidator = {
  organizationId: z.object({
    organizationId: z.uuid({ message: 'Invalid organization Id' }),
  }),
  revenueQuery: z
    .object({
      from: z.coerce.date().optional(),
      to: z.coerce.date().optional(),
      stage: z.enum(['all', 'won', 'lost']).default('all'),
      groupBy: z.enum(['day', 'week', 'month', 'year']).default('month'),
    })
    .refine((data) => !data.from || !data.to || data.from <= data.to, {
      message: 'From date must be before or equal to To date',
      path: ['to'],
    }),
}
export declare namespace VDashboard {
  type organizationId = z.infer<typeof dashboardValidator.organizationId>
  type revenueQuery = z.infer<typeof dashboardValidator.revenueQuery>
}
