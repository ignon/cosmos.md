import Note from '../models/Note.js'
import server, { createContext } from '../server.js'

export const getNotesInDatabase = async () => {
  const notes = await Note.find({})
  return notes.map(note => note.toJSON())
}

export const executeOperation = async (query, variables = null) => {
  const contextValue = await createContext({ req: {} })
  const { body } = await server.executeOperation({ query, variables }, { contextValue })
  return body.singleResult
}
