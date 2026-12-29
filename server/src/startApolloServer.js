import { expressMiddleware } from '@as-integrations/express5'
import cors from 'cors'
import express from 'express'
import path from 'path'
import fs from 'fs'
import server, { createContext } from './server.js'
import connectDatabase from './db.js'
import setupNotes from './setupNotes/setupNotes.js'
import logger from './utils/logger.js'
import config from './utils/config.js'
import app from './app.js'

const { NODE_ENV, NODE_ENVS } = config

// Built client (copied here by the Dockerfile)
const publicDir = path.resolve('public')

export const startApolloServer = async (port) => {
  await connectDatabase()
  if (NODE_ENV !== NODE_ENVS.TEST) {
    await setupNotes()
  }

  await server.start()
  app.use('/graphql', cors(), express.json(), expressMiddleware(server, {
    context: createContext
  }))

  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir))
    app.get('/{*path}', (_request, response) => {
      response.sendFile(path.join(publicDir, 'index.html'))
    })
  }

  let httpServer
  await new Promise(resolve =>
    httpServer = app.listen({ port }, resolve)
  )

  logger.info(`Server ready at port ${port}`)

  return { app, server, httpServer }
}

export default startApolloServer
