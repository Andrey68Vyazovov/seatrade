import { adminRequests } from '../setup'
import { adminGoodsSchema } from './schema'

export const goodsApi = adminRequests(adminGoodsSchema)
