import { _async, _await,ExtendedModel, model, modelAction, modelClass, modelFlow } from 'mobx-keystone'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Base } from './base'

const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0))

@model('Test/Store')
class TestStore extends ExtendedModel(modelClass<Base>(Base), {}) {
  public resetCalled = false

  @modelAction
  resetState = () => { this.resetCalled = true }
}

@model('Test/AsyncStore')
class AsyncStore extends ExtendedModel(modelClass<Base>(Base), {}) {
  public initCalled = false

  @modelFlow
  init = _async(function* (this: AsyncStore) {
    yield* _await(Promise.resolve())
    this.initCalled = true
  })
}

@model('Test/ErrorStore')
class ErrorStore extends ExtendedModel(modelClass<Base>(Base), {}) {
  @modelFlow
  init = _async(function* (this: ErrorStore) {
    yield* _await(Promise.reject(new Error('init failed')))
  })
}

describe('Base', () => {
  let store: TestStore

  beforeEach(() => { store = new TestStore({}) })

  it('starts unmounted and uninitialized', () => {
    expect(store.mounted).toBe(false)
    expect(store.initialized).toBe(false)
  })

  it('mount() sets mounted=true synchronously', () => {
    store.mount()
    expect(store.mounted).toBe(true)
  })

  it('mount() is idempotent', async () => {
    const spy = vi.spyOn(store, '_setupMount')
    store.mount()
    store.mount()
    expect(spy).toHaveBeenCalledTimes(1)
    await flushPromises()
  })

  it('initialized=true after init resolves', async () => {
    store.mount()
    expect(store.initialized).toBe(false)
    await flushPromises()
    expect(store.initialized).toBe(true)
  })

  it('unmount() resets flags and calls resetState', async () => {
    store.mount()
    await flushPromises()
    store.unmount()
    expect(store.mounted).toBe(false)
    expect(store.initialized).toBe(false)
    expect(store.resetCalled).toBe(true)
  })

  it('init() is called on mount', async () => {
    const async_ = new AsyncStore({})
    async_.mount()
    await flushPromises()
    expect(async_.initCalled).toBe(true)
  })

  it('error is captured and initialized=true on init failure', async () => {
    const err = new ErrorStore({})
    err.mount()
    await flushPromises()
    expect(err.error).toBe('init failed')
    expect(err.initialized).toBe(true)
  })
})
