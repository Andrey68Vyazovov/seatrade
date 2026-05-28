import axios from 'axios'

import { env } from './env'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from './tokens'

const refreshClient = axios.create({ baseURL: env.VITE_API_URL })

export const api = axios.create({ baseURL: env.VITE_API_URL })

api.interceptors.request.use((config) => {
  const accessToken = getAccessToken()

  if (accessToken) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

let isRefreshing = false
let pendingQueue: Array<(token: string | null) => void> = []

const resolveQueue = (token: string | null) => {
  pendingQueue.forEach((cb) => cb(token))
  pendingQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean }

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error)
    }

    if (originalRequest.url?.includes('auth/refresh')) {
      clearTokens()
      return Promise.reject(error)
    }

    if (originalRequest._retry) {
      return Promise.reject(error)
    }

    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      clearTokens()
      return Promise.reject(error)
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push((token) => {
          if (!token) {
            reject(error)
            return
          }

          originalRequest.headers = originalRequest.headers ?? {}
          originalRequest.headers.Authorization = `Bearer ${token}`
          resolve(api(originalRequest))
        })
      })
    }

    originalRequest._retry = true
    isRefreshing = true

    try {
      const refreshResponse = await refreshClient.post('auth/refresh', {
        refresh_token: refreshToken,
      })

      const refreshedTokens = refreshResponse.data?.data
      if (!refreshedTokens?.access_token || !refreshedTokens?.refresh_token) {
        clearTokens()
        resolveQueue(null)
        return Promise.reject(error)
      }

      setTokens({
        access_token: refreshedTokens.access_token,
        refresh_token: refreshedTokens.refresh_token,
      })

      resolveQueue(refreshedTokens.access_token)
      originalRequest.headers = originalRequest.headers ?? {}
      originalRequest.headers.Authorization = `Bearer ${refreshedTokens.access_token}`
      return api(originalRequest)
    } catch (refreshError) {
      clearTokens()
      resolveQueue(null)
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)
