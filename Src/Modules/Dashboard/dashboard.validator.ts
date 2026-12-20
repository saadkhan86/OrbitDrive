import z from 'zod'

export const dashboardValidator = {
  overview: z.object({
    organizationId: z.uuid({ message: 'Invalid organization Id' }),
  }),
}
export declare namespace VDashboard {
  type organizationId = z.infer<typeof dashboardValidator.overview>
}
