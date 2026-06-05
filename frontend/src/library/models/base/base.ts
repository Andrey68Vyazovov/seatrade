import { model, Model, modelAction, modelFlow, prop, _async, _await } from 'mobx-keystone'

@model('Base')
export class Base extends Model({
  mounted:     prop(false),
  initialized: prop(false),
  error:       prop<string | null>(() => null),
}) {
  @modelFlow
  init = _async(function* (this: Base) {
    yield* _await(Promise.resolve())
  })

  resetState(): void {}

  mount = () => {
    if (this.mounted) return
    this._setupMount()
    void this._runInit()
  }

  @modelAction
  unmount = () => {
    this.mounted     = false
    this.initialized = false
    this.error       = null
    this.resetState()
  }

  @modelAction
  _setupMount = () => {
    this.mounted     = true
    this.initialized = false
    this.error       = null
  }

  @modelFlow
  _runInit = _async(function* (this: Base) {
    try {
      yield* _await(this.init())
    } catch (e: unknown) {
      this.error = e instanceof Error ? e.message : String(e)
    } finally {
      this.initialized = true
    }
  })
}

export default Base
