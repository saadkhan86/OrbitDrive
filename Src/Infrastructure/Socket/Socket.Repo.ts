import { VAuth } from '../../Modules/Auth/auth.validator'
import ConversationRepo from '../../Modules/Conversation/Conversation.repo'
import ConversationMemberRepo from '../../Modules/ConversationMember/ConversationMember.repo'
import MessageRepo from '../../Modules/Message/Message.repo'
import { CreateMessage } from './types.socket'

class SocketRepo {
  private async createConversation(data: { userId: string }) {
    return await ConversationRepo.create(data)
  }
  private async createMembers(data: {
    conversationId: string
    members: string[]
  }) {
    const membersWithConv: { conversationId: string; userId: string }[] =
      data.members.map((member) => ({
        conversationId: data.conversationId,
        userId: member,
      }))
    return await ConversationMemberRepo.create(membersWithConv)
  }
  private async findConversation(data: { members: string[] }) {
    return await ConversationMemberRepo.findExisting({ members: data.members })
  }
  private async createMessage(data: {
    userId: string
    conversationId: string
    content: any
  }) {
    return MessageRepo.create({
      ...data,
    })
  }
  public async create(user: VAuth.userId, data: CreateMessage) {
    if (data.conversationId) {
      return await this.createMessage({
        userId: user.userId,
        conversationId: data.conversationId,
        content: data.content,
      })
    }
    const existingConversation = await this.findConversation({
      members: [user.userId, data.receiverId],
    })
    if (existingConversation && existingConversation.length == 2) {
      return await this.createMessage({
        userId: user.userId,
        conversationId: existingConversation[0]?.conversationId!,
        content: data.content,
      })
    }
    const createdConversation = await this.createConversation({
      userId: user.userId,
    })
    const createdMembers = await this.createMembers({
      conversationId: createdConversation?.id!,
      members: [user.userId, data.receiverId],
    })
    const message = await this.createMessage({
      userId: user.userId,
      conversationId: createdMembers?.conversationId!,
      content: data.content,
    })
    return message
  }
}
export default new SocketRepo()
