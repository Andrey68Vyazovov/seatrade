import { makeAutoObservable } from 'mobx'

import type { AuthCredentialsInput, ITokens, ResourceState } from '@/adapter/types'
import type { IError } from '@/library/api'

import { requests } from '../setup'
import { createResourceState } from '../state'
import { toLoginRequest, toRegisterRequest } from './mapper'
import { schema } from './schema'

const api = requests(schema)

class AuthService {
  public state: ResourceState<ITokens, IError> = createResourceState<ITokens>()

  constructor() {
    makeAutoObservable(this)
  }

  get data() {
    return this.state.data
  }

  private setLoading = () => {
    this.state = { ...this.state, status: 'loading', error: null }
  }

  private setData = (data: ITokens) => {
    this.state = { data, status: 'ready', error: null }
    return data
  }

  private setError = (error: IError) => {
    this.state = { ...this.state, status: 'error', error }
  }

  init = async () => {}

  destroy = async () => {
    this.state = createResourceState<ITokens>()
  }

  register = async (input: AuthCredentialsInput) => {
    this.setLoading()
    try {
      return this.setData(await api.register(toRegisterRequest(input)))
    } catch (error) {
      this.setError(error as IError)
      throw error
    }
  }

  login = async (input: AuthCredentialsInput) => {
    this.setLoading()
    try {
      return this.setData(await api.login(toLoginRequest(input)))
    } catch (error) {
      this.setError(error as IError)
      throw error
    }
  }
}

export { AuthService }
