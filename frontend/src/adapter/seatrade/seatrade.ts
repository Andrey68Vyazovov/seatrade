import { computed } from 'mobx'

import type { IAdapter } from '../adapter'
import { mitt } from '../events'
import setup from './setup'

import { AuthService } from './auth'
import { UserService } from './user'

import type { ITokens, IUser } from '../types'

class Seatrade implements IAdapter {
  public setup = setup

  private services = {
    auth: new AuthService(),
    user: new UserService(),
  }

  public init = async () => {
    this.subscribe()

    await this.services.auth.init()
    await this.services.user.init()
  }

  public destroy = async () => {
    await this.services.auth.destroy()
    await this.services.user.destroy()
  }

  public emit = mitt.emit

  @computed
  public get auth(): ITokens | null {
    return this.services.auth.data
  }

  @computed
  public get user(): IUser | null {
    return this.services.user.data
  }

  private subscribe = () => {
    mitt.on('auth.login', this.services.auth.login)
    mitt.on('auth.register', this.services.auth.register)
    mitt.on('auth.refresh', this.services.auth.refresh)
    mitt.on('auth.logout', this.services.auth.logout)

    mitt.on('user.read', this.services.user.read)
    mitt.on('user.update', this.services.user.update)
    mitt.on('user.delete', this.services.user.delete)
  }
}

export { Seatrade }
