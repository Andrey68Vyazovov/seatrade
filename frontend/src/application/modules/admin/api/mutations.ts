import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'

import { goodsApi } from '@/adapter/seatrade/admin'
import type { IGoodPayload, IGoodPatch } from '@/adapter/types'

import { goodsQueryKey } from './queries'

type ApiError = AxiosError<{ detail: string }>

const useInvalidateGoods = () => {
  const qc = useQueryClient()
  return () => qc.invalidateQueries({ queryKey: goodsQueryKey })
}

export const useCreateGoodMutation = (onError: (msg: string) => void) => {
  const invalidate = useInvalidateGoods()
  return useMutation({
    mutationFn: (data: IGoodPayload) => goodsApi.createGood(data),
    onSuccess:  () => invalidate(),
    onError:    (e: ApiError) => onError(e.response?.data?.detail ?? e.message),
  })
}

export const useUpdateGoodMutation = (onError: (msg: string) => void) => {
  const invalidate = useInvalidateGoods()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IGoodPatch }) =>
      goodsApi.updateGood({ path: { id }, body: data }),
    onSuccess:  () => invalidate(),
    onError:    (e: ApiError) => onError(e.response?.data?.detail ?? e.message),
  })
}

export const useToggleGoodMutation = () => {
  const invalidate = useInvalidateGoods()
  return useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      goodsApi.updateGood({ path: { id }, body: { is_active } }),
    onSuccess: () => invalidate(),
  })
}

export const useDeleteGoodMutation = () => {
  const invalidate = useInvalidateGoods()
  return useMutation({
    mutationFn: (id: string) => goodsApi.deleteGood({ id }),
    onSuccess:  () => invalidate(),
  })
}
