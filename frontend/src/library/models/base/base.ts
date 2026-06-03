import { runInAction } from 'mobx'

/**
 * Base class for all module stores.
 * Provides mount/unmount lifecycle with idempotency and state reset.
 *
 * Usage:
 *   class MyStore extends Base {
 *     items = []
 *     constructor() { super(); makeAutoObservable(this) }
 *     protected async init() { ... load data ... }
 *     protected resetState() { this.items = [] }
 *   }
 *
 *   // In component:
 *   useEffect(() => { store.mount(); return store.unmount }, [])
 *   if (!store.mounted)      return null
 *   if (!store.initialized)  return <Loader />
 */
export class Base {
  mounted     = false
  initialized = false
  error: unknown = null

  // Override in subclass to load initial data
  protected async init(): Promise<void> {}

  // Override in subclass to reset domain-specific state on unmount
  protected resetState(): void {}

  mount = () => {
    if (this.mounted) return
    this.mounted = true
    this.initialized = false
    this.error = null
    void this._runInit()
  }

  unmount = () => {
    this.mounted = false
    this.initialized = false
    this.error = null
    this.resetState()
  }

  private _runInit = async () => {
    try {
      await this.init()
    } catch (e: unknown) {
      runInAction(() => { this.error = e })
    } finally {
      runInAction(() => { this.initialized = true })
    }
  }
}

export default Base
