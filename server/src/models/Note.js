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

// from mongo shell: db.notes.createIndex({ userId: 1, title: 'text' }, { unique: 1 })
schema.index({ userId: 1, zettelId: 1 }, { unique: true })
schema.index({ userId: 1, tags: 1 })
schema.index({ userId: 1, wikilinks: 1 })


schema.set('toJSON', {
  transform: (_obj, json) => {
    delete json._id
    delete json.__v
  }
})


export default mongoose.model('Note', schema)