import __ from 'lodash'
import { parseNote } from '../markdown/noteParser.js'
import Note, { CASE_INSENSITIVE } from '../models/Note.js'
import User from '../models/User.js'
import { requireAuth } from '../middleware/middlewareCheck.js'
import mongoose from 'mongoose'
import { escapeRegexSubstring } from '../utils/utils.js'
import { userInputError } from '../utils/errors.js'
import { dateScalar } from './customScalars.js'


const MAX_RECENT_NOTES = 20

const updateRecentNotes = async (note, userId) => {
  const noteId = note._id
  if (!noteId) return

  // move note to the end of the list and keep only the latest ones
  await User.findByIdAndUpdate(userId, { $pull: { recentNotes: noteId } })
  await User.findByIdAndUpdate(userId, {
    $push: { recentNotes: { $each: [noteId], $slice: -MAX_RECENT_NOTES } }
  })
}


const resolvers = {
  Query: {
    allNotes: (_, args, ctx) => {
      const userId = ctx.userOrDefaultId

      return Note.find({ userId }).exec()
    },
    findNote: async (_, { query, title, zettelId }, ctx) => {
      const userId = ctx.userOrDefaultId

      const zettelIdRegex = /^\d+$/
      const isValidZettelId = zettelIdRegex.test(query)

      let mongoQuery
      if (zettelId) {
        mongoQuery = { userId, zettelId }
      }
      else if (title) {
        mongoQuery = { userId, title }
      }
      else if (query) {
        mongoQuery = (isValidZettelId)
          ? { $or: [{ userId, zettelId: query }, { userId, title: query }] }
          : { userId, title: query }
      }

      return Note.findOne(mongoQuery).collation(CASE_INSENSITIVE).exec()
    },
    searchNotes: async (_, args, ctx) => {
      const userId = ctx.userOrDefaultId
      const input = escapeRegexSubstring(args.input)

      if (!input && !ctx.userId) {
        return Note.find({ userId }).exec()
      }

      if (!input) {
        const user = await User
          .findById(userId)
          .populate('recentNotes')
        
        const { recentNotes } = user
        const sortedNotes = __.sortBy(recentNotes, n => ( 
          n.modified || Number.MIN_VALUE
        ))
          .reverse()

        return sortedNotes
      }

      const $regex = new RegExp(`^${input}`, 'i')

      const notes = await Note.find({
        $or: [
          { userId, title: { $regex } },
          { userId, $text: { $search: input } },
        ]
      })
        .limit(20)

      return notes
    },
    // findLatestNotes: async (_, args, ctx) => {
    //   requireAuth(ctx)

    //   try {
    //     const userId = mongoose.Types.ObjectId(ctx.userId)
    //     const user = await User
    //       .findById(userId)
    //       .populate('recentNotes')

    //     const { recentNotes } = user

    //   }
    //   catch(error) {
    //     throw userInputError('Input error ' + error.message)
    //   }
    // },
    allTags: async (_, args, ctx) => {
      const userId = ctx.userOrDefaultId

      const tags = await Note.find({ userId }).distinct('tags')
      return tags
    }
  },
  Date: dateScalar,
  Note: {
    backlinks: async ({ title }, args, context) => {
      const { backlinks } = context.loaders
      return await backlinks.load(title)
    },
    wikilinks: ({ wikilinks }) => {
      return wikilinks ?? []
    },
    userId: ({ userId }) => {
      if (typeof userId === 'string') {
        return new mongoose.Types.ObjectId(userId)
      }
      return userId
    },
  },
  Mutation: {
    addNote: async (_, args, ctx) => {
      requireAuth(ctx)
      const { userId } = ctx

      const note = parseNote(args.note)
      note.userId = userId

      try {
        const newNote = new Note(note)
        const savedNote = await newNote.save()

        await updateRecentNotes(savedNote, userId)
        return savedNote.toJSON()
      }
      catch(error) {
        throw userInputError('Input error ' + error.message)
      }
    },
    editNote: async (_, args, ctx) => {
      requireAuth(ctx)
      const { userId } = ctx

      const note = parseNote(args.note)
      note.userId = ctx.userId

      const { title } = note

      const updatedNote = await Note.findOneAndUpdate({ userId, title }, note, {
        upsert: true,
        new: true,
        collation: CASE_INSENSITIVE
      })

      await updateRecentNotes(updatedNote, userId)

      return updatedNote
    },
  }
}

export default resolvers

