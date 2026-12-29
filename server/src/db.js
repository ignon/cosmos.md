import mongoose from 'mongoose'
import config from './utils/config.js'
import logger from './utils/logger.js'
import Note from './models/Note.js'
import User from './models/User.js'

export const connectDatabase = async () => {
  await mongoose.connect(config.MONGODB_URI, { autoIndex: false })
  logger.info('connected to MongoDB')

  await Note.createIndexes()
  await User.createIndexes()
}

export default connectDatabase
