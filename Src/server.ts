import './Config/env.config'
import Fastify from 'fastify'
import {
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod'
import { startServer } from './Config/startServer.config'

const server = Fastify({
  trustProxy: true,
  bodyLimit: 10 * 1024 * 1024,
  logger: false,
})

server.setValidatorCompiler(validatorCompiler)

server.setSerializerCompiler(serializerCompiler)

startServer(server)
