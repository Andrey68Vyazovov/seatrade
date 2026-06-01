import type { IGoodItem, IIconOption } from '@/adapter/types'

export type UIGoodRow = {
  id:         string
  icon:       string
  name:       string
  priceRange: string
  isActive:   boolean
}

export type UIGoodFormValues = {
  name:     string
  icon:     string
  minPrice: string
  maxPrice: string
}

export type AdminGoodsView = {
  loading:    boolean
  goods:      UIGoodRow[]
  icons:      IIconOption[]
  mode:       'list' | 'create' | 'edit'
  formTitle:  string
  formValues: UIGoodFormValues
  error:      string | null
  onOpenCreate: () => void
  onOpenEdit:   (id: string) => void
  onClose:      () => void
  onSave:       (values: UIGoodFormValues) => Promise<void>
  onToggle:     (id: string) => Promise<void>
  onDelete:     (id: string) => Promise<void>
}

type Actions = Pick<AdminGoodsView, 'onOpenCreate' | 'onOpenEdit' | 'onClose' | 'onSave' | 'onToggle' | 'onDelete'>

export function view(
  goods:     IGoodItem[],
  icons:     IIconOption[],
  mode:      'list' | 'create' | 'edit',
  editingId: string | null,
  error:     string | null,
  loading:   boolean,
  actions:   Actions,
): AdminGoodsView {
  const editing = editingId ? goods.find(g => g.id === editingId) ?? null : null

  return {
    loading,
    goods: goods.map(g => ({
      id:         g.id,
      icon:       g.icon,
      name:       g.name,
      priceRange: `${g.min_price} – ${g.max_price}`,
      isActive:   g.is_active,
    })),
    icons,
    mode,
    formTitle:  mode === 'edit' ? 'Редактировать товар' : 'Новый товар',
    formValues: editing
      ? { name: editing.name, icon: editing.icon, minPrice: String(editing.min_price), maxPrice: String(editing.max_price) }
      : { name: '', icon: '', minPrice: '', maxPrice: '' },
    error,
    ...actions,
  }
}
