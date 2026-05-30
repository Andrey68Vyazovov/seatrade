import { makeAutoObservable } from 'mobx'

import type { IToast, ToastKind } from '../../types'
import { TOAST_KIND } from '../../types'

class ToastService {
  current: IToast | null = null

  constructor() {
    makeAutoObservable(this)
  }

  show = (message: string, kind: ToastKind = TOAST_KIND.Default) => {
    this.current = { id: Date.now(), message, kind }
  }

  clear = () => {
    this.current = null
  }

  init = async () => {}
  destroy = async () => { this.current = null }
}

export { ToastService }
