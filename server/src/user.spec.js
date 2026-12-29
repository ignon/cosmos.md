import User from './models/User.js'
import mongoose from 'mongoose'
import { REGISTER, LOGIN } from './queries.js'
import startApolloServer from './startApolloServer.js'
import { executeOperation } from './utils/test_helper.js'
import supertest from 'supertest'

let httpServer, api

const executeQuery = executeOperation

beforeAll(async () => {
  const setup = await startApolloServer(3000)
  httpServer = setup.httpServer

  api = supertest(httpServer)
  await User.deleteMany({})
})

describe('basics', () => {
  test('creating user', async () => {
    const user = {
      username: 'arde',
      password: 'kissa3'
    }

    const result = await executeQuery(REGISTER, user)

    const { token } = result.data.register
    expect(token).toBeTruthy()
    expect(typeof token).toBe('string')
  })
  
  test('creating user without password fails', async () => {
    const user = { username: 'arde' }

    const result = await executeQuery(REGISTER, user)
    expect(result.errors[0].message).toMatch(/Variable "\$password".*?non-null/i)
  })

  test('login works', async () => {
    const user = { username: 'konna', password: 'kissa3' }
    await executeQuery(REGISTER, user)

    const result = await executeQuery(LOGIN, user)
    const token = result.data.login.token

    expect(typeof token).toBe('string')

    const requestWithAuth = await api
      .post('/graphql')
      .send({ query: '{ allNotes { title } }' })
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    expect(requestWithAuth.body.errors).toBeUndefined()
    const notes = requestWithAuth.body.data.allNotes
    expect(notes).toEqual([])
  })
})


afterAll(async () => {
  await mongoose.connection.close()
  httpServer.close()
})