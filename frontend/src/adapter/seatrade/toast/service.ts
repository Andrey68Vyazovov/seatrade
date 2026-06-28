import { toast } from 'sonner'

import type { ToastKind } from '../../types'
import { TOAST_KIND } from '../../types'

class ToastService {
  show = (message: string, kind: ToastKind = TOAST_KIND.Default) => {
    if (kind === TOAST_KIND.Danger) {
      toast.error(message)
    } else if (kind === TOAST_KIND.Gold) {
      toast.success(message)
    } else {
      toast(message)
    }
  }

  init = async () => {}
  destroy = async () => {
    toast.dismiss()
  }
}

export { ToastService }
