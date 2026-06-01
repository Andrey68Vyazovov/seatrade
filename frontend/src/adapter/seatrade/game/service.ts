import { makeAutoObservable, runInAction } from 'mobx'

import type { GamePhase, IGood, IPort, IPlayer, IPirate, PirateEventChoice } from '../../types'
import { PHASE, PIRATE_CHOICE, TOAST_KIND } from '../../types'

import { PLAYER, ECONOMY, ENCOUNTER, EVENT } from './config'
import { gameMessages as M } from './config'
import { makePorts, goodById } from './utils'

import {
  BalanceSync, PlayerController, PiratesAI, EventScheduler, WreckWatcher, PriceTicker,
  makePlayer,
} from './systems'
import type { ScheduledEvent } from './systems'

import { requests } from '../setup'
import { gameSchema } from './schema'
import type { ToastService } from '../toast'

const gameHttp = requests(gameSchema)

class GameService {
  phase: GamePhase  = PHASE.Title
  player: IPlayer   = makePlayer()
  ports: IPort[]    = []
  pirates: IPirate[] = []
  goods: IGood[]    = []

  private balanceSync     = new BalanceSync()
  private playerCtl       = new PlayerController()
  private piratesAi       = new PiratesAI()
  private eventScheduler  = new EventScheduler()
  private wreckWatcher    = new WreckWatcher()
  private priceTicker     = new PriceTicker()

  constructor(private toasts: ToastService) {
    makeAutoObservable(this)
  }

  // ---- computed

  get nearestPort(): { port: IPort; dist: number } {
    let best = this.ports[0]
    let bestD = Infinity
    for (const p of this.ports) {
      const d = Math.hypot(p.x - this.player.x, p.y - this.player.y)
      if (d < bestD) { bestD = d; best = p }
    }
    return { port: best, dist: bestD }
  }

  get canDock(): boolean { return this.nearestPort.dist < ECONOMY.dockRange }
  get speed():   number  { return Math.hypot(this.player.vx, this.player.vy) }

  // ---- lifecycle

  start = async () => {
    const raw = await gameHttp.listGoods()
    const goods: IGood[] = raw.map(g => ({ id: g.id, name: g.name, icon: g.icon, min: g.min_price, max: g.max_price }))

    let gold: number | undefined
    try { gold = (await gameHttp.start()).gold } catch { /* use default */ }

    runInAction(() => {
      this.goods   = goods
      this.ports   = makePorts(goods)
      this.player  = makePlayer(gold)
      this.priceTicker.init(this.ports, goods)
      this.phase   = PHASE.Playing
    })
  }

  reset = async () => {
    runInAction(() => {
      this.pirates = []
      this.balanceSync.resetDock()
      this.piratesAi.reset()
      this.eventScheduler.reset()
      this.wreckWatcher.reset()
      this.priceTicker.reset()
    })
    await this.start()
  }

  togglePause = () => {
    if (this.phase === PHASE.Playing)      this.phase = PHASE.Paused
    else if (this.phase === PHASE.Paused)  this.phase = PHASE.Playing
  }

  // ---- player actions

  dock = () => {
    if (this.phase === PHASE.Playing && this.canDock) {
      this.balanceSync.resetDock()
      this.phase = PHASE.Docked
    }
  }

  undock = async () => {
    if (this.phase !== PHASE.Docked) return
    runInAction(() => { this.phase = PHASE.Playing })
    try {
      const result = await this.balanceSync.flushDock()
      if (result) runInAction(() => this.applyServerBalance(result))
    } catch { /* optimistic */ }
  }

  repair = () => {
    const { player } = this
    if (player.hull >= PLAYER.maxHull)    { this.toasts.show(M.repair.alreadyFull);                       return }
    if (player.gold < ECONOMY.repairCost) { this.toasts.show(M.repair.notEnoughGold, TOAST_KIND.Danger); return }
    this.player = { ...player, gold: player.gold - ECONOMY.repairCost, hull: PLAYER.maxHull }
    this.balanceSync.addDockDelta(-ECONOMY.repairCost)
    this.toasts.show(M.repair.success(ECONOMY.repairCost), TOAST_KIND.Gold)
  }

  tradeBuy = (goodId: string) => {
    const { player } = this
    const price = this.nearestPort.port.prices[goodId]
    if (player.gold < price || player.hold.length >= player.holdCap) return
    this.player = { ...player, gold: player.gold - price, hold: [...player.hold, goodId] }
    this.balanceSync.addDockDelta(-price)
    this.toasts.show(M.trade.bought(goodById(goodId, this.goods).name, price), TOAST_KIND.Danger)
    this.checkEndgame()
  }

  tradeSell = (goodId: string) => {
    const { player } = this
    const price = this.nearestPort.port.prices[goodId]
    const idx = player.hold.indexOf(goodId)
    if (idx < 0) return
    const hold = [...player.hold]
    hold.splice(idx, 1)
    this.player = { ...player, gold: player.gold + price, hold }
    this.balanceSync.addDockDelta(price)
    this.toasts.show(M.trade.sold(goodById(goodId, this.goods).name, price), TOAST_KIND.Gold)
    this.checkEndgame()
  }

  resolvePirateEvent = async (choice: PirateEventChoice) => {
    const { player } = this
    let bribeDelta = 0

    if (choice === PIRATE_CHOICE.Fight) {
      if (Math.random() < ENCOUNTER.fightLoseChance) {
        this.loseCargoPct(ENCOUNTER.fightCargoLossPct)
        this.toasts.show(M.pirate.fightLost(Math.round(ENCOUNTER.fightCargoLossPct * 100)), TOAST_KIND.Danger)
      } else {
        this.toasts.show(M.pirate.fightWon, TOAST_KIND.Gold)
      }
    } else if (choice === PIRATE_CHOICE.Bribe) {
      if (player.gold < ENCOUNTER.bribeCost) { this.toasts.show(M.pirate.notEnoughGoldBribe, TOAST_KIND.Danger); return }
      bribeDelta = -ENCOUNTER.bribeCost
      this.player = { ...this.player, gold: this.player.gold - ENCOUNTER.bribeCost }
      this.toasts.show(M.pirate.bribed(ENCOUNTER.bribeCost), TOAST_KIND.Danger)
    } else {
      if (Math.random() < ENCOUNTER.fleeLoseChance) {
        this.loseCargoPct(ENCOUNTER.fleeCargoLossPct)
        this.toasts.show(M.pirate.fleeLost(Math.round(ENCOUNTER.fleeCargoLossPct * 100)), TOAST_KIND.Danger)
      } else {
        this.toasts.show(M.pirate.fleeWon, TOAST_KIND.Gold)
      }
    }

    this.player = { ...this.player, hull: Math.max(0, this.player.hull - EVENT.hullDamage) }
    this.piratesAi.grantInvincibility()
    this.phase = PHASE.Playing

    if (bribeDelta !== 0) {
      const result = await this.balanceSync.sendImmediate(bribeDelta)
      if (result) runInAction(() => this.applyServerBalance(result))
    }

    runInAction(() => this.checkEndgame())
  }

  // ---- game loop

  tick = (dt: number, keys: Set<string>) => {
    if (this.phase !== PHASE.Playing) return

    this.player = this.playerCtl.tick(this.player, keys, this.canDock)

    const piratesResult = this.piratesAi.tick(this.pirates, this.player, dt)
    this.pirates = piratesResult.pirates
    if (piratesResult.hit) this.phase = PHASE.PirateEvent

    const event = this.eventScheduler.tick(dt)
    if (event) this.applyScheduledEvent(event)

    const updatedPorts = this.priceTicker.tick(dt, this.ports, this.goods)
    if (updatedPorts) this.ports = updatedPorts

    if (this.wreckWatcher.tick(dt, this.player.hull)) {
      this.player = { ...this.player, hull: 0 }
      this.toasts.show(M.endgame.wreck, TOAST_KIND.Danger)
      this.phase = PHASE.Lose
    }

    this.checkEndgame()
  }

  // ---- private

  private applyScheduledEvent = (event: ScheduledEvent) => {
    if (event === 'pirate') this.phase = PHASE.PirateEvent
    else if (event === 'storm') this.applyStorm()
    else if (event === 'find')  this.applyFind()
  }

  private applyStorm = () => {
    const { player } = this
    if (player.hold.length > 0) {
      const idx = Math.floor(Math.random() * player.hold.length)
      const lostId = player.hold[idx]
      this.player = {
        ...player,
        hull: Math.max(0, player.hull - EVENT.hullDamage),
        hold: player.hold.filter((_, i) => i !== idx),
      }
      this.toasts.show(M.storm.cargoLost(goodById(lostId, this.goods).name), TOAST_KIND.Danger)
    } else {
      this.player = { ...player, hull: Math.max(0, player.hull - EVENT.hullDamage) }
      this.toasts.show(M.storm.holdEmpty, TOAST_KIND.Danger)
    }
  }

  private applyFind = () => {
    this.player = {
      ...this.player,
      gold: this.player.gold + EVENT.findReward,
      hull: Math.max(0, this.player.hull - EVENT.hullDamage),
    }
    this.toasts.show(M.find(EVENT.findReward), TOAST_KIND.Gold)
  }

  private loseCargoPct = (pct: number) => {
    const { player } = this
    const lose = Math.ceil(player.hold.length * pct)
    const hold = [...player.hold]
    for (let i = 0; i < lose && hold.length > 0; i++) {
      hold.splice(Math.floor(Math.random() * hold.length), 1)
    }
    this.player = { ...player, hold }
  }

  private applyServerBalance = (result: { gold: number; game_over: boolean }) => {
    this.player = { ...this.player, gold: result.gold }
    if (result.game_over) {
      this.toasts.show(M.endgame.treasuryEmpty, TOAST_KIND.Danger)
      this.phase = PHASE.Lose
    }
  }

  private checkEndgame = () => {
    if (this.phase === PHASE.Win || this.phase === PHASE.Lose) return
    if (this.player.gold >= ECONOMY.winGold) { this.phase = PHASE.Win; return }
    if (this.player.hull <= 0) { this.phase = PHASE.Lose; return }
    if (this.goods.length > 0) {
      const minPrice = Math.min(...this.goods.map(g => g.min))
      const broke = this.player.gold < minPrice && this.player.hold.length === 0
      if (broke) this.phase = PHASE.Lose
    }
  }
}

export { GameService }
