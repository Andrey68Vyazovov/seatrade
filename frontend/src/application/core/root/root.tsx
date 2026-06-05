import { useEffect } from 'react'
import { observer } from 'mobx-react-lite'

import { Providers } from '@/application/core/providers'
import rootStore from './rootStore'

import { Loader } from './internal'

const Root = observer(() => {
  useEffect(() => {
    void rootStore.mount()

    return () => {
      void rootStore.unmount()
    }
  }, [])

  if (!rootStore.ready) return <Loader />

  return <Providers />
})

export { Root }
