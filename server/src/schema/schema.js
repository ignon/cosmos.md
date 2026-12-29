import _ from 'lodash'
import { makeExecutableSchema } from '@graphql-tools/schema'
import noteTypeDefs from './noteTypeDefs.js'
import noteResolvers from './noteResolvers.js'
import authTypeDefs from './authTypeDefs.js'
import authResolvers from './authResolvers.js'

const baseTypeDefs = `#graphql
  type Mutation
  type Query
`

const schema = makeExecutableSchema({
  typeDefs: [baseTypeDefs, noteTypeDefs, authTypeDefs],
  resolvers: _.merge({}, noteResolvers, authResolvers)
})

export default schema
