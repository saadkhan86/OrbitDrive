import { getTableColumns } from 'drizzle-orm'
import { deals } from '../../Infrastructure/Database/schemas/deals.Schema'

const { clientId, assignedTo, ...dealRefColumns } = getTableColumns(deals)
export default dealRefColumns
