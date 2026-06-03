import { makeAutoObservable, runInAction } from 'mobx'

import { Base } from '@/library/models'
import { mitt } from '@/adapter/events'
import type { IGoodItem, IIconOption } from '@/adapter/types'
import { view } from './view'
import type { UIGoodFormValues } from './types'

class GoodsAdminStore extends Base {
  goods:     IGoodItem[]                 = []
  icons:     IIconOption[]               = []
  mode:      'list' | 'create' | 'edit' = 'list'
  editingId: string | null              = null
  formError: string | null              = null

  constructor() {
    super()
    makeAutoObservable(this)
  }

  get view() {
    return view(this.goods, this.icons, this.mode, this.editingId, this.formError, {
      onOpenCreate: this.openCreate,
      onOpenEdit:   this.openEdit,
      onClose:      this.closeForm,
      onSave:       this.save,
      onToggle:     this.toggle,
      onDelete:     this.delete,
    })
  }

  protected async init() {
    const [goods, icons] = await Promise.all([
      mitt.emit('admin.goods.list'),
      mitt.emit('admin.goods.icons'),
    ])
    runInAction(() => { this.goods = goods; this.icons = icons })
  }

  protected resetState() {
    this.goods     = []
    this.icons     = []
    this.mode      = 'list'
    this.editingId = null
    this.formError = null
  }

  openCreate = () => {
    this.mode = 'create'
    this.editingId = null
    this.formError = null
  }

  openEdit = (id: string) => {
    this.mode = 'edit'
    this.editingId = id
    this.formError = null
  }

  closeForm = () => {
    this.mode = 'list'
    this.editingId = null
    this.formError = null
  }

  save = async (values: UIGoodFormValues) => {
    const min = parseInt(values.minPrice)
    const max = parseInt(values.maxPrice)
    const data = { name: values.name.trim(), icon: values.icon, min_price: min, max_price: max }

    try {
      runInAction(() => { this.formError = null })

      if (this.mode === 'create') {
        const good = await mitt.emit('admin.goods.create', data)
        runInAction(() => { this.goods = [...this.goods, good]; this.mode = 'list' })
      } else if (this.editingId) {
        const good = await mitt.emit('admin.goods.update', { id: this.editingId, ...data })
        runInAction(() => {
          this.goods = this.goods.map(g => g.id === good.id ? good : g)
          this.mode = 'list'
          this.editingId = null
        })
      }
    } catch (e: unknown) {
      runInAction(() => {
        const err = e as { response?: { data?: { detail?: string } }; message?: string }
        this.formError = err.response?.data?.detail ?? err.message ?? 'Ошибка при сохранении'
      })
    }
  }

  toggle = async (id: string) => {
    const good = this.goods.find(g => g.id === id)
    if (!good) return
    try {
      const updated = await mitt.emit('admin.goods.update', { id, is_active: !good.is_active })
      runInAction(() => { this.goods = this.goods.map(g => g.id === updated.id ? updated : g) })
    } catch { /* silent: статус не изменился */ }
  }

  delete = async (id: string) => {
    try {
      await mitt.emit('admin.goods.delete', id)
      runInAction(() => { this.goods = this.goods.filter(g => g.id !== id) })
    } catch { /* silent: товар остался в списке */ }
  }
}

export const goodsStore = new GoodsAdminStore()
