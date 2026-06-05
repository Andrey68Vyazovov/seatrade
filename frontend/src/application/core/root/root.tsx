import { observer } from 'mobx-react-lite'
import { useEffect } from 'react'

import { Providers } from '@/application/core/providers'

import { Loader } from './internal'
import rootStore from './rootStore'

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
