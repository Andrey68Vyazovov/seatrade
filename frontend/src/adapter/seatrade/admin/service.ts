import type { IGoodPayload, IGoodPatch } from '@/adapter/types'
import { goodsApi } from './goods-api'

class AdminService {
  list   = () => goodsApi.listGoods()
  icons  = () => goodsApi.listIcons()
  create = (data: IGoodPayload) => goodsApi.createGood(data)
  update = ({ id, ...patch }: { id: string } & IGoodPatch) =>
    goodsApi.updateGood({ path: { id }, body: patch })
  delete = (id: string) => goodsApi.deleteGood({ id })
}

export { AdminService }
