import { ApolloServer } from '@apollo/server'
import schema from './schema/schema.js'
import config from './utils/config.js'
import createDataloaders from './dataloaders/createDataLoaders.js'
import User from './models/User.js'

let testUser, defaultUser

const { NODE_ENV, NODE_ENVS } = config
const TEST_MODE = (NODE_ENV === NODE_ENVS.TEST)

const getUserId = async ({ userId }) => {
  if (userId) return userId
  if (TEST_MODE) {
    if (!testUser) {
      testUser = (await User.find({ username: 'TestUser' }))[0]
    }
    if (testUser) {
      return testUser._id
    }
  }

  return null
}

const getDefaultUserId = async () => {
  if (TEST_MODE) {
    return null
  }

  if (!defaultUser) {
    defaultUser = await User.findOne({ username: 'defaultUser' })
  }

  if (!defaultUser) {
    throw new Error('defaultUser not set')
  }

  return defaultUser._id
}

export const createContext = async ({ req = {} }) => {
  const userId = await getUserId(req)
  const defaultUserId = await getDefaultUserId()
  const userOrDefaultId = userId || defaultUserId

  return {
    userId,
    defaultUserId,
    userOrDefaultId,
    loaders: createDataloaders({ userId: userOrDefaultId })
  }
}

const server = new ApolloServer({
  schema,
  introspection: true
})

export default server
