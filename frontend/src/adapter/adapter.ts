import { computed } from 'mobx'

import { mitt } from './events'
import { Seatrade } from './seatrade'

import type { ITokens, IUser } from './types'
import type { GameService } from './seatrade/game'
import type { ToastService } from './seatrade/toast'
import type { Config } from '@/library/api'

export abstract class IAdapter {
  public abstract get auth(): ITokens | null
  public abstract get user(): IUser | null
  public abstract get game(): GameService
  public abstract get toast(): ToastService

  public abstract init(): Promise<void>
  public abstract destroy(): Promise<void>
  public abstract emit: typeof mitt.emit
  public abstract setup(config: Config): Promise<void>
}

class Adapter implements IAdapter {
  private instance: IAdapter = new Seatrade()

  public set(adapter: IAdapter) {
    this.instance = adapter
  }

  @computed
  public get auth() {
    return this.instance.auth
  }

  @computed
  public get user() {
    return this.instance.user
  }

  public get game() {
    return this.instance.game
  }

  public get toast() {
    return this.instance.toast
  }

  public init = async () => {
    await this.instance.init()
  }

  public destroy = async () => {
    await this.instance.destroy()
  }

  public emit = mitt.emit

  public setup = async (config: Config) => {
    await this.instance.setup(config)
  }
}

const adapter = new Adapter()

export { adapter }
