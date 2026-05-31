import { Client, Requests, Errors, Mocks, Logger, type Config, type Schema } from '@/library/api'
import { tokenStorage } from '@/application/core/token-storage'

const errors = new Errors({})

let isInitialized = false

const setup = async (config: Config) => {
  if (isInitialized) return

  const logger = new Logger(config, { response: true, error: true })
  const { instance } = new Client(config, logger, errors.create)

  instance.interceptors.request.use((request) => {
    const token = tokenStorage.getAccess()
    if (token) {
      request.headers = request.headers ?? {}
      request.headers['Authorization'] = `Bearer ${token}`
    }
    return request
  })

  Requests.setup(instance)

  if (config.mock) {
    const mocks = new Mocks(['/src/adapter/seatrade/mocks'])
    await mocks.setup(instance, 300)
  }

  isInitialized = true
}

export const requests = <S extends Schema>(schema: S) => Requests.createFrom(schema)

export default setup
