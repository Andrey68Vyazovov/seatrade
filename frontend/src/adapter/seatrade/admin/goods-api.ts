import { requests } from '../setup'
import { adminGoodsSchema } from './schema'

export const goodsApi = requests(adminGoodsSchema)
