import { GraphQLError } from 'graphql'

export const requireAuth = (context) => {
  if (!context.userId) {
    throw new GraphQLError('User not logged in', {
      extensions: { code: 'UNAUTHENTICATED' }
    })
  }
}
