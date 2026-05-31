import { computed, flow, makeObservable, observable } from 'mobx'

import { adapter } from '@/adapter/adapter'
import { env } from '@/application/core/config'
import { tokenStorage } from '@/application/core/token-storage'

const adapterConfig = {
  base: env.VITE_API_URL,
  mock: env.__NODE_ENV__ === 'mock',
  dev: env.__NODE_ENV__ !== 'production',
}

class Store {
  mounted = false
  initialized = false
  loading = false

  // Monotonic counter guarding against React StrictMode's dev-only
  // mount → unmount → mount double-invoke. The async flows below can otherwise
  // interleave (unmount resolving after the second mount), leaving the store
  // permanently at ready === false. Only the latest scheduled operation commits.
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
    return Boolean(tokenStorage.getAccess())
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

const store = new Store()

export { Store }
export default store
