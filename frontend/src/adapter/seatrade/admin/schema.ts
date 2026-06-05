import type { IGoodItem, IGoodPatch, IGoodPayload, IIconOption } from '@/adapter/types'
import type { RequestInput } from '@/library/api'

export const adminGoodsSchema = {
  listGoods: {
    url:      'admin/goods',
    method:   'get' as const,
    request:  undefined as unknown as RequestInput<never, never, never>,
    response: undefined as unknown as IGoodItem[],
  },
  listIcons: {
    url:      'admin/goods/icons',
    method:   'get' as const,
    request:  undefined as unknown as RequestInput<never, never, never>,
    response: undefined as unknown as IIconOption[],
  },
  createGood: {
    url:      'admin/goods',
    method:   'post' as const,
    request:  undefined as unknown as RequestInput<never, never, IGoodPayload>,
    response: undefined as unknown as IGoodItem,
  },
  updateGood: {
    url:      'admin/goods/{id}',
    method:   'patch' as const,
    request:  undefined as unknown as RequestInput<{ id: string }, never, IGoodPatch>,
    response: undefined as unknown as IGoodItem,
  },
  deleteGood: {
    url:      'admin/goods/{id}',
    method:   'delete' as const,
    request:  undefined as unknown as RequestInput<{ id: string }, never, never>,
    response: undefined as unknown as void,
  },
}
