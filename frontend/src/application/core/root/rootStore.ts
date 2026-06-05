import { computed, flow, makeObservable, observable } from 'mobx'

import { adapter } from '@/adapter/adapter'
import { env } from '@/application/core/config'
import { tokenStorage } from '@/application/core/token-storage'

const adapterConfig = {
  base: env.VITE_API_URL,
  mock: env.__NODE_ENV__ === 'mock',
  dev: env.__NODE_ENV__ !== 'production',
}

class RootStore {
  mounted = false
  initialized = false
  loading = false

  private generation = 0

  constructor() {
    makeObservable(this, {
      mounted: observable,
      initialized: observable,
      loading: observable,
      ready: computed,
      mount: flow,
      unmount: flow,
    })
  }

  get isAuthorized() {
    if (env.__NODE_ENV__ === 'mock') return false
    return Boolean(tokenStorage.get())
  }

  get user() {
    return adapter.user
  }

  get ready() {
    return this.mounted && this.initialized && !this.loading
  }

  *mount(): Generator<Promise<void>, void, unknown> {
    const generation = ++this.generation

    this.mounted = true
    this.loading = true
    this.initialized = false

    try {
      yield adapter.setup(adapterConfig)
      yield adapter.init()
    } finally {
      if (generation === this.generation) {
        this.initialized = true
        this.loading = false
      }
    }
  }

  *unmount(): Generator<Promise<void>, void, unknown> {
    const generation = ++this.generation

    yield adapter.destroy()

    if (generation === this.generation) {
      this.mounted = false
      this.initialized = false
    }
  }
}

const rootStore = new RootStore()

export { RootStore }
export default rootStore
