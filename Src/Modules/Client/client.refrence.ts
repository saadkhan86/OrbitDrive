import { getTableColumns } from 'drizzle-orm'
import { clients } from '../../Infrastructure/Database/schemas/clients.Schema'

const { ...clientRefColumns } = getTableColumns(clients)
export default clientRefColumns
