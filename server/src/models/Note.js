import mongoose from 'mongoose'


const title = {
  type: String,
  required: true,
  minlength: 1,
}

const zettelId = {
  type: String,
  required: true,
  minlength: 5
}

const text = {
  type: String,
  required: true
}


// Titles and wikilinks match regardless of case. Queries on them must pass
// the same collation to match case-insensitively and to use the index.
export const CASE_INSENSITIVE = { locale: 'en', strength: 2 }

const schema = new mongoose.Schema({
  title,
  zettelId,
  userId: {
    type: mongoose.Schema.ObjectId,
    required: true
  },
  tags: [String],
  text,
  wikilinks: [String],
  'modified': Date
})

// Indexes are created in db.js on startup (autoIndex is off).
// Title is unique per user (editNote upserts by title); the text index is
// for searchNotes. A unique *text* index would make every title word unique.
schema.index({ userId: 1, zettelId: 1 }, { unique: true })
schema.index({ userId: 1, title: 1 }, { unique: true, collation: CASE_INSENSITIVE })
schema.index({ userId: 1, title: 'text' })
schema.index({ userId: 1, tags: 1 })
schema.index({ userId: 1, wikilinks: 1 }, { collation: CASE_INSENSITIVE })


schema.set('toJSON', {
  transform: (_obj, json) => {
    delete json._id
    delete json.__v
  }
})


export default mongoose.model('Note', schema)