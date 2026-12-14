import { FastifyReply, FastifyRequest } from 'fastify'
import { VConversation } from '../Conversation/conversation.validator'
import { VMessageValidator } from './message.validator'
import { messageService } from './message.service'
import { IReply } from '../../Interfaces/IReply'

export const messageController = {
  query: async (request: FastifyRequest, reply: FastifyReply) => {
    const messages: IReply.queryReturn = await messageService.query(
      request.params as VConversation.conversationId,
      request.query as VMessageValidator.query,
    )
    reply.status(200).send({
      success: true,
      message: 'messages fetched successfully',
      data: { messages },
    })
  },
}
