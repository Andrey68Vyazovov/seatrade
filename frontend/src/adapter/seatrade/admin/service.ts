import type { IGoodInput, IGoodPatch } from '@/adapter/types'

import { requests } from '../setup'
import { toGoodPatch, toGoodPayload } from './mapper'
import { adminGoodsSchema } from './schema'

const api = requests(adminGoodsSchema)

class AdminService {
  list   = () => api.listGoods()
  icons  = () => api.listIcons()
  create = (input: IGoodInput) => api.createGood(toGoodPayload(input))
  update = ({ id, ...patch }: { id: string } & IGoodPatch) =>
    api.updateGood({ path: { id }, body: toGoodPatch(patch) })
  delete = (id: string) => api.deleteGood({ id })
}

export { AdminService }
