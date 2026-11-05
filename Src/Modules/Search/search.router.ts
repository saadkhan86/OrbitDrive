import { FastifyInstance } from 'fastify'
import { searchValidator } from './search.validator'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'
import { searchController } from './search.controller'
import { authorizationHook } from '../../Infrastructure/Plugins/hooks/hook.plugin'

export const searchRouter = async (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['Search'] }
  })
  // app.addHook('preHandler', authenticate.user)
  // app.addHook('preHandler', authorizationHook.role())
  app.get(
    '/',
    {
      schema: {
        summary: 'Search across organization resources',
        querystring: searchValidator.query,
        params: searchValidator.organizationId,
      },
    },
    searchController.query,
  )
}
