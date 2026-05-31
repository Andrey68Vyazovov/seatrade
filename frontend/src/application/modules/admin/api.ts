import axios from 'axios'

import { env } from '@/application/core/config'
import { tokenStorage } from '@/application/core/token-storage'

const adminHttp = axios.create({ baseURL: env.VITE_API_URL })

adminHttp.interceptors.request.use((config) => {
  const token = tokenStorage.getAdmin()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export type GoodItem = {
  id: string
  name: string
  icon: string
  min_price: number
  max_price: number
  is_active: boolean
  sort_order: number
  created_at: string
}

export type IconOption = {
  emoji: string
  label: string
}

export type GoodPayload = {
  name: string
  icon: string
  min_price: number
  max_price: number
  sort_order: number
}

export type GoodPatch = Partial<GoodPayload & { is_active: boolean }>

export const goodsApi = {
  list:   ()                         => adminHttp.get<GoodItem[]>('/admin/goods').then(r => r.data),
  icons:  ()                         => adminHttp.get<IconOption[]>('/admin/goods/icons').then(r => r.data),
  create: (data: GoodPayload)        => adminHttp.post<GoodItem>('/admin/goods', data).then(r => r.data),
  update: (id: string, data: GoodPatch) => adminHttp.patch<GoodItem>(`/admin/goods/${id}`, data).then(r => r.data),
  delete: (id: string)               => adminHttp.delete(`/admin/goods/${id}`),
}
