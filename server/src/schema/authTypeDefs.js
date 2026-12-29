const typeDefs = `#graphql
  type Token {
    token: String!
  }

  extend type Mutation {
    register(
      username: String!
      password: String!
    ): Token

    login(
      username: String!
      password: String!
    ): Token
  }
`

export default typeDefs