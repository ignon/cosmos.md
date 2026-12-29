import { GraphQLError } from 'graphql'

export const userInputError = (message) => (
  new GraphQLError(message, { extensions: { code: 'BAD_USER_INPUT' } })
)

export const authenticationError = (message) => (
  new GraphQLError(message, { extensions: { code: 'UNAUTHENTICATED' } })
)
