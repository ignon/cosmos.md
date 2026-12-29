import { ALL_NOTES, ADD_NOTE, FIND_NOTE, REGISTER, SEARCH_NOTES } from './queries.js'
import mongoose from 'mongoose'
import Note from './models/Note.js'
import User from './models/User.js'
import connectDatabase from './db.js'
import { getNotesInDatabase, executeOperation } from './utils/test_helper.js'
import setupNotes from './setupNotes/setupNotes.js'

/**
 * There are multiple ways to test backend:
 * 1. Test requests from front end
 * 2. Tests from back end
 * 3. Ingegration tests with front end
 */

const notes = [
  {
    title: 'ApolloServer',
    zettelId: '202106221711',
    text: '[[GraphQL]] server compatible with [[ApolloClient]]. #backend #node #graphql',
  },
  {
    title: 'GraphQL',
    zettelId: '202106221713',
    text: 'GraphQL is a query language for APIs. Used with tools like [[ApolloClient]] and [[ApolloServer]]. #backend #node'
  },
  {
    title: 'Redis',
    zettelId: '202106221715',
    text: '[[JWT]] #gottagofast'
  }
]

const serverExecute = executeOperation

beforeAll(async () => {
  await connectDatabase()
})

describe('database is empty', () => {

  beforeAll(async () => {
    await Note.deleteMany({})
    await User.deleteMany({})
    await setupNotes()
    await serverExecute(REGISTER, { username: 'TestUser', password: 'Password' })
  })

  test('adding note works', async () => {
    const note = {
      title: 'ApolloClientTest',
      zettelId: '202106222712',
      text: '[[GraphQL]] client for [[ApolloServer]]. #backend #node #graphql',
    }

    const result = await serverExecute(ADD_NOTE, { note })

    const addedNote = result.data.addNote
    const { title, zettelId, text, tags, wikilinks } = addedNote

    expect(title).toBe(note.title)
    expect(zettelId).toBe(note.zettelId)
    expect(text).toContain(note.text)
    expect(tags).toEqual(['backend', 'node', 'graphql'].sort())
    expect(wikilinks).toEqual(['ApolloServer', 'GraphQL'])
  })
})


describe('when notes exists', () => {
  beforeAll(async () => {
    await Note.deleteMany({})

    for (const note of notes) {
      const result = await serverExecute(ADD_NOTE, { note })
      expect(result.data.addNote).toBeTruthy()
    }
  })

  test('getting notes works', async () => {
    const { data } = await serverExecute(ALL_NOTES)
    expect(data.allNotes).toBeInstanceOf(Array)
    expect(data.allNotes).toHaveLength(notes.length)
  })

  describe('note creation, wikilinks and backlinks get created', () => {
    let addedNote
    const note = {
      title: 'ApolloClient',
      zettelId: '202106222712',
      text: '[[NonExistentNote]]  [[GraphQL]] [[ApolloServer]]',
    }

    beforeAll(async () => {
      const result = await serverExecute(ADD_NOTE, { note })
      addedNote = result.data.addNote
    })

    test('basic stuff', () => {
      const { title, zettelId } = addedNote

      expect(title).toBe(note.title)
      expect(zettelId).toBe(note.zettelId)
    })


    test('wikilinks work', async () => {
      const { wikilinks } = addedNote
      expect(wikilinks).toEqual(['ApolloServer', 'GraphQL', 'NonExistentNote'])
    })

    test('backlinks work', async () => {
      const backlinks = addedNote.backlinks.map(link => link.title)

      const notesInDatabase = await getNotesInDatabase()
      const notesThatHaveWikilinkToOurNote = notesInDatabase
        .filter(note => note.wikilinks.includes('ApolloClient'))
        .map(({ title }) =>  title)

      expect(backlinks).toEqual(notesThatHaveWikilinkToOurNote)
      expect(backlinks).toEqual(['ApolloServer', 'GraphQL'])
    })
  })
})

describe('deletion works', () => {
  test('deleting duplicate notes fails', async () => {
    const note = {
      title: 'ApolloClient2',
      zettelId: '1278397129',
      text: '[[NonExistentNote]] [[GraphQL]] [[ApolloServer]]',
    }

    const result = await serverExecute(ADD_NOTE, { note })
    expect(result.data.addNote.title).toBe('ApolloClient2')

    const result2 = await serverExecute(ADD_NOTE, { note })
    expect(result2.errors[0].message).toContain('duplicate key')
  })
})


describe('search', () => {
  test('titles can share words and are found by word', async () => {
    const titles = ['react hooks', 'react router']

    for (const [i, title] of titles.entries()) {
      const note = { title, zettelId: `30000${i}`, text: 'text' }
      const result = await serverExecute(ADD_NOTE, { note })
      expect(result.errors).toBeUndefined()
    }

    const { data } = await serverExecute(SEARCH_NOTES, { input: 'router' })
    expect(data.searchNotes.map(n => n.title)).toEqual(['react router'])
  })
})


describe('note titles', () => {
  beforeAll(async () => {
    const notes = [
      { title: 'Space Note', zettelId: '400000', text: '[[linking note]]' },
      { title: 'Linking Note', zettelId: '400001', text: '[[ space note ]] [[SPACE NOTE]]' },
    ]

    for (const note of notes) {
      const result = await serverExecute(ADD_NOTE, { note })
      expect(result.errors).toBeUndefined()
    }
  })

  test('wikilinks can contain spaces', async () => {
    const { data } = await serverExecute(FIND_NOTE, { query: 'Linking Note' })
    expect(data.findNote.wikilinks).toEqual(['space note'])
  })

  test('notes are found regardless of case', async () => {
    const { data } = await serverExecute(FIND_NOTE, { query: 'SPACE note' })
    expect(data.findNote.title).toBe('Space Note')
  })

  test('backlinks match regardless of case', async () => {
    const { data } = await serverExecute(FIND_NOTE, { query: 'Space Note' })
    expect(data.findNote.backlinks.map(n => n.title)).toEqual(['Linking Note'])
  })

  test('titles differing only by case are duplicates', async () => {
    const note = { title: 'space NOTE', zettelId: '400002', text: 'text' }
    const result = await serverExecute(ADD_NOTE, { note })
    expect(result.errors[0].message).toContain('duplicate key')
  })
})


afterAll(async () => {
  await mongoose.connection.close()
})