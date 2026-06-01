import axios from 'axios'

import { Client, Requests, Errors, Mocks, Logger, type Config, type Schema } from '@/library/api'
import { tokenStorage } from './token-storage'

const errors = new Errors({})

let isInitialized = false
let _adminAxios: ReturnType<typeof axios.create> | null = null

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

  _adminAxios = axios.create({ baseURL: config.base })
  _adminAxios.interceptors.request.use((request) => {
    const token = tokenStorage.getAdmin()
    if (token) {
      request.headers = request.headers ?? {}
      request.headers['Authorization'] = `Bearer ${token}`
    }
    return request
  })

  if (config.mock) {
    const mocks = new Mocks(['/src/adapter/seatrade/mocks'])
    await mocks.setup(instance, 300)
  }

  isInitialized = true
}

export const requests      = <S extends Schema>(schema: S) => Requests.createFrom(schema)
export const adminRequests = <S extends Schema>(schema: S) => Requests.createFrom(schema, _adminAxios!)

export default setup
