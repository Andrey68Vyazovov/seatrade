import axios from 'axios'

import { env } from './env'
import { tokenStorage } from '../token-storage'

export const api = axios.create({ baseURL: env.VITE_API_URL })

api.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccess()

  if (accessToken) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})
