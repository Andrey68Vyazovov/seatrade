import { makeAutoObservable } from 'mobx'

import type { IUser, UpdatePasswordInput, ResourceState } from '@/adapter/types'
import type { IError } from '@/library/api'

import { requests } from '../setup'
import { createResourceState } from '../state'
import { schema } from './schema'

const api = requests(schema)

class UserService {
  public state: ResourceState<IUser, IError> = createResourceState<IUser>()

  constructor() {
    makeAutoObservable(this)
  }

  get data() {
    return this.state.data
  }

  private setLoading = () => {
    this.state = { ...this.state, status: 'loading', error: null }
  }

  private setData = (data: IUser) => {
    this.state = { data, status: 'ready', error: null }
    return data
  }

  private setError = (error: IError) => {
    this.state = { ...this.state, status: 'error', error }
  }

  init = async () => {}

  destroy = async () => {
    this.state = createResourceState<IUser>()
  }

  read = async () => {
    this.setLoading()
    try {
      return this.setData(await api.read())
    } catch (error) {
      this.setError(error as IError)
      throw error
    }
  }

  update = async (input: UpdatePasswordInput) => {
    this.setLoading()
    try {
      return this.setData(await api.update(input))
    } catch (error) {
      this.setError(error as IError)
      throw error
    }
  }

  delete = async () => {
    this.setLoading()
    try {
      await api.delete()
      await this.destroy()
    } catch (error) {
      this.setError(error as IError)
      throw error
    }
  }
}

export { UserService }
