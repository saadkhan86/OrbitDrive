export type CursorTypes = {
  CursorPayload: {
    createdAt: string
    id: string
  }
  CursorQuery: {
    cursor: {
      createdAt: Date
      id: string
    } | null
  }
}
