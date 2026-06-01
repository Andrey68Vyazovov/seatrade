import { computed } from 'mobx'

import type { IAdapter } from '../adapter'
import { mitt } from '../events'
import setup from './setup'

import { AuthService } from './auth'
import { UserService } from './user'
import { GameService } from './game'
import { ToastService } from './toast'
import { AdminService } from './admin'

import type { ITokens, IUser } from '../types'

class Seatrade implements IAdapter {
  public setup = setup

  private services: {
    auth:  AuthService
    user:  UserService
    toast: ToastService
    game:  GameService
    admin: AdminService
  }

  private initialized = false

  constructor() {
    const toast = new ToastService()
    this.services = {
      auth:  new AuthService(),
      user:  new UserService(),
      toast,
      game:  new GameService(toast),
      admin: new AdminService(),
    }
  }

  public init = async () => {
    if (this.initialized) return
    this.initialized = true

    this.subscribe()

    await this.services.auth.init()
    await this.services.user.init()
    await this.services.toast.init()
  }

  public destroy = async () => {
    if (!this.initialized) return
    this.initialized = false

    await this.services.auth.destroy()
    await this.services.user.destroy()
    await this.services.toast.destroy()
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

  public get toast(): ToastService {
    return this.services.toast
  }

  private subscribe = () => {
    mitt.on('auth.login',    this.services.auth.login)
    mitt.on('auth.register', this.services.auth.register)

    mitt.on('user.read',   this.services.user.read)
    mitt.on('user.update', this.services.user.update)
    mitt.on('user.delete', this.services.user.delete)

    mitt.on('game.start',          async () => { await this.services.game.start() })
    mitt.on('game.reset',          async () => { await this.services.game.reset() })
    mitt.on('game.toggle-pause',   async () => { this.services.game.togglePause() })
    mitt.on('game.dock',           async () => { this.services.game.dock() })
    mitt.on('game.undock',         async () => { await this.services.game.undock() })
    mitt.on('game.repair',         async () => { this.services.game.repair() })
    mitt.on('game.trade.buy',      async (goodId) => { this.services.game.tradeBuy(goodId) })
    mitt.on('game.trade.sell',     async (goodId) => { this.services.game.tradeSell(goodId) })
    mitt.on('game.pirate.resolve', async (choice) => { await this.services.game.resolvePirateEvent(choice) })

    mitt.on('admin.goods.list',   this.services.admin.list)
    mitt.on('admin.goods.icons',  this.services.admin.icons)
    mitt.on('admin.goods.create', this.services.admin.create)
    mitt.on('admin.goods.update', this.services.admin.update)
    mitt.on('admin.goods.delete', this.services.admin.delete)
  }
}

export { Seatrade }
