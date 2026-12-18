import { FastifyInstance } from 'fastify'
import { conversationValidator } from '../Conversation/conversation.validator'
import { messageValidator } from './message.validator'
import { messageController } from './message.controller'
import { authenticate } from '../../Infrastructure/Plugins/hooks/authentication.hook'

export const messageRouter = (app: FastifyInstance) => {
  app.addHook('onRoute', (route) => {
    route.schema = { ...route.schema, tags: ['Messages'] }
  })
  app.addHook('preHandler', authenticate.user)

  app.get(
    '/',
    {
      schema: {
        summary: 'List or search messages in a conversation',
        params: conversationValidator.conversationId,
        querystring: messageValidator.query,
      },
    },
    messageController.query,
  )
}
