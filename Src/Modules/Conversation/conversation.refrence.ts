import { getTableColumns } from 'drizzle-orm'
import { conversations } from '../../Infrastructure/Database/schemas/conversations.Schema'

const { createdBy, ...conversationRefColumns } = getTableColumns(conversations)
export default conversationRefColumns
