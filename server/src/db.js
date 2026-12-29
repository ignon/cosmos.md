import mongoose from 'mongoose'
import config from './utils/config.js'
import logger from './utils/logger.js'
import Note, { CASE_INSENSITIVE } from './models/Note.js'
import User from './models/User.js'

// The title text index used to be created by hand as unique, which made every
// word of a title unique per user. Mongoose's syncIndexes() can't tell it apart
// from the current one, so it has to be dropped explicitly.
const dropLegacyTextIndex = async () => {
  const indexes = await Note.collection.indexes().catch(() => [])
  const legacy = indexes.find(i => i.name === 'userId_1_title_text' && i.unique)

  if (legacy) {
    await Note.collection.dropIndex(legacy.name)
    logger.info('dropped legacy unique text index')
  }
}

// Title and wikilink indexes used to be case-sensitive. An index can't be
// recreated with a different collation under the same name, so drop the old ones.
const dropCaseSensitiveIndexes = async () => {
  const indexes = await Note.collection.indexes().catch(() => [])
  const names = ['userId_1_title_1', 'userId_1_wikilinks_1']
  const stale = indexes.filter(i =>
    names.includes(i.name) && i.collation?.strength !== CASE_INSENSITIVE.strength
  )

  for (const index of stale) {
    await Note.collection.dropIndex(index.name)
    logger.info(`dropped case-sensitive index ${index.name}`)
  }
}

export const connectDatabase = async () => {
  await mongoose.connect(config.MONGODB_URI, { autoIndex: false })
  logger.info('connected to MongoDB')

  await dropLegacyTextIndex()
  await dropCaseSensitiveIndexes()
  await Note.createIndexes()
  await User.createIndexes()
}

export default connectDatabase
