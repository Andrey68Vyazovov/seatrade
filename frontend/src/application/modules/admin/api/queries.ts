import { useQuery } from '@tanstack/react-query'

import { goodsApi } from '@/adapter/seatrade/admin'

export const goodsQueryKey = ['admin', 'goods'] as const
export const iconsQueryKey = ['admin', 'icons'] as const

export const useGoodsQuery = () =>
  useQuery({
    queryKey: goodsQueryKey,
    queryFn:  () => goodsApi.listGoods(),
  })

export const useIconsQuery = () =>
  useQuery({
    queryKey: iconsQueryKey,
    queryFn:  () => goodsApi.listIcons(),
  })
