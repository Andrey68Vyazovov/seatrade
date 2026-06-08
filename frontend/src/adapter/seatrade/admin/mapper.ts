import type {
  DtoGoodItem,
  DtoGoodPatch,
  DtoGoodPayload,
  IGoodInput,
  IGoodItem,
  IGoodPatch,
} from '@/adapter/types'

// DTO (snake) → домен (camel)
export const toGoodItem = (dto: DtoGoodItem): IGoodItem => ({
  id: dto.id,
  name: dto.name,
  icon: dto.icon,
  minPrice: dto.min_price,
  maxPrice: dto.max_price,
  isActive: dto.is_active,
  createdAt: dto.created_at,
})

// Домен (camel) → DTO (snake)
export const toGoodPayload = (input: IGoodInput): DtoGoodPayload => ({
  name: input.name,
  icon: input.icon,
  min_price: input.minPrice,
  max_price: input.maxPrice,
})

export const toGoodPatch = (patch: IGoodPatch): DtoGoodPatch => {
  const dto: DtoGoodPatch = {}
  if (patch.name !== undefined) dto.name = patch.name
  if (patch.icon !== undefined) dto.icon = patch.icon
  if (patch.minPrice !== undefined) dto.min_price = patch.minPrice
  if (patch.maxPrice !== undefined) dto.max_price = patch.maxPrice
  if (patch.isActive !== undefined) dto.is_active = patch.isActive
  return dto
}
