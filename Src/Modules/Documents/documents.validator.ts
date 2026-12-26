import z from 'zod'

export const documentValidator = {
  organizationId: z.object({
    organizationId: z.uuid({ message: 'invalid type of organization id' }),
  }),
  create: z.object({
    name: z.string().min(1, 'Name is required'),
    entityType: z.enum(['organization', 'client', 'deal', 'task'], {
      message: 'invalid entity type selected',
    }),
    entityId: z.uuid({ message: 'invalid type of entity id' }),
    url: z.string(),
  }),
  query: z.object({
    search: z.string(),
    
  }),
}
export declare namespace VDocument {
  type organizationId = z.infer<typeof documentValidator.organizationId>
  type create = z.infer<typeof documentValidator.create>
}
