import { FastifyInstance } from 'fastify'
import { conversationValidator } from './conversation.validator'
import { conversationController } from './conversation.controller'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'

export const conversationRouter = (app: FastifyInstance) => {
  app.addHook('preHandler', authenticate.user)
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['conversations'] }
  })

  app.get(
    '/',
    {
      schema: {
        summary: 'List or search conversations',
        querystring: conversationValidator.query,
      },
    },
    conversationController.query,
  )

  app.get(
    '/:conversationId',
    {
      schema: {
        summary: 'Get conversation details with members and messages',
        params: conversationValidator.conversationId,
        querystring: conversationValidator.membersAndmessages,
      },
    },
    conversationController.getById,
  )
}
