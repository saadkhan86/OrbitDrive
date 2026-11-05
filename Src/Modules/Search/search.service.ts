import ClientRepo from '../Client/Client.repo'
import DealRepo from '../Deal/Deal.repo'
import TaskRepo from '../Task/Task.repo'
import { VSearchQuery } from './search.validator'

export const searchService = {
  query: async (query: VSearchQuery.organizationId & VSearchQuery.query) => {
    const { search, limit, page, types, organizationId } = query
    const [clients, deals, tasks] = await Promise.all([
      types.includes('clients')
        ? ClientRepo.query({ organizationId, search, limit, page })
        : [],
      types.includes('deals')
        ? DealRepo.query({ organizationId, search, page, limit })
        : [],
      types.includes('tasks')
        ? TaskRepo.query({ organizationId, search, limit, cursor: null })
        : [],
    ])
    return { clients, deals, tasks }
  },
}
