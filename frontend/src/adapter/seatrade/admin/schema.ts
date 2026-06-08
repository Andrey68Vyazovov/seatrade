import type { DtoGoodItem, DtoGoodPatch, DtoGoodPayload, IIconOption } from '@/adapter/types'
import type { RequestInput } from '@/library/api'

import { toGoodItem } from './mapper'

export const adminGoodsSchema = {
  listGoods: {
    url:      'admin/goods',
    method:   'get' as const,
    request:  undefined as unknown as RequestInput<never, never, never>,
    response: (raw: DtoGoodItem[]) => raw.map(toGoodItem),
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
    request:  undefined as unknown as RequestInput<never, never, DtoGoodPayload>,
    response: (raw: DtoGoodItem) => toGoodItem(raw),
  },
  updateGood: {
    url:      'admin/goods/{id}',
    method:   'patch' as const,
    request:  undefined as unknown as RequestInput<{ id: string }, never, DtoGoodPatch>,
    response: (raw: DtoGoodItem) => toGoodItem(raw),
  },
  deleteGood: {
    url:      'admin/goods/{id}',
    method:   'delete' as const,
    request:  undefined as unknown as RequestInput<{ id: string }, never, never>,
    response: undefined as unknown as void,
  },
}
