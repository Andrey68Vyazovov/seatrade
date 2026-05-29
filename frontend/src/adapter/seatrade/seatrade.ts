import { computed } from 'mobx'

import type { IAdapter } from '../adapter'
import { mitt } from '../events'
import setup from './setup'

import { AuthService } from './auth'
import { UserService } from './user'
import { GameService } from './game'

import type { ITokens, IUser } from '../types'

class Seatrade implements IAdapter {
  public setup = setup

  private services = {
    auth: new AuthService(),
    user: new UserService(),
    game: new GameService(),
  }

  private initialized = false

  public init = async () => {
    if (this.initialized) return
    this.initialized = true

    this.subscribe()

    await this.services.auth.init()
    await this.services.user.init()
  }

  public destroy = async () => {
    if (!this.initialized) return
    this.initialized = false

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

  public get game(): GameService {
    return this.services.game
  }

  private subscribe = () => {
    mitt.on('auth.login',    this.services.auth.login)
    mitt.on('auth.register', this.services.auth.register)
    mitt.on('auth.refresh',  this.services.auth.refresh)
    mitt.on('auth.logout',   this.services.auth.logout)

    mitt.on('user.read',   this.services.user.read)
    mitt.on('user.update', this.services.user.update)
    mitt.on('user.delete', this.services.user.delete)

    mitt.on('game.start',          async () => { this.services.game.start() })
    mitt.on('game.reset',          async () => { this.services.game.reset() })
    mitt.on('game.toggle-pause',   async () => { this.services.game.togglePause() })
    mitt.on('game.dock',           async () => { this.services.game.dock() })
    mitt.on('game.undock',         async () => { this.services.game.undock() })
    mitt.on('game.repair',         async () => { this.services.game.repair() })
    mitt.on('game.trade.buy',      async (goodId) => { this.services.game.tradeBuy(goodId) })
    mitt.on('game.trade.sell',     async (goodId) => { this.services.game.tradeSell(goodId) })
    mitt.on('game.pirate.resolve', async (choice) => { this.services.game.resolvePirateEvent(choice) })
  }
}

export { Seatrade }
