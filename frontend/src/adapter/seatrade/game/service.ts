import { makeAutoObservable, runInAction } from 'mobx'

import type { GamePhase, IGood, IPort, IPlayer, IPirate, PirateEventChoice, IToast } from '../../types'
import {
  GOODS, PORT_DEFS, GAME_W, GAME_H,
  DOCK_RANGE, REPAIR_COST, PIRATE_CHASE_RANGE,
  WIN_GOLD, INITIAL_GOLD, HOLD_CAP,
} from './constants'
import { requests } from '../setup'
import { gameSchema } from './schema'

const gameHttp = requests(gameSchema)

// ---- helpers

function rollPrices(): Record<string, number> {
  const prices: Record<string, number> = {}
  for (const g of GOODS) prices[g.id] = Math.floor(g.min + Math.random() * (g.max - g.min + 1))
  return prices
}

function makePorts(): IPort[] {
  return PORT_DEFS.map(d => ({ ...d, prices: rollPrices() }))
}

function makePlayer(gold = INITIAL_GOLD): IPlayer {
  return {
    x: GAME_W / 2, y: GAME_H / 2,
    vx: 0, vy: 0,
    heading: -Math.PI / 2,
    hull: 100,
    gold,
    hold: [],
    holdCap: HOLD_CAP,
    maxSpeed: 5,
  }
}

const PIRATE_SPAWNS = [{ x: 440, y: 200 }, { x: 200, y: 420 }, { x: 660, y: 380 }]

function makePirates(): IPirate[] {
  return PIRATE_SPAWNS.map(s => ({
    x: s.x, y: s.y,
    heading: Math.random() * Math.PI * 2,
    targetHeading: Math.random() * Math.PI * 2,
    driftTimer: 0,
    mode: 'drift' as const,
    speed: 2,
    cooldown: 0,
    bounceVx: 0,
    bounceVy: 0,
  }))
}

// ---- balance sync

const OFFLINE_TIMEOUT_MS = 10_000

class BalanceSync {
  // delta accumulated during docked phase (trade + repair)
  private dockDelta = 0
  // queue of unsent immediate deltas (pirate events while offline)
  private offlineQueue: number[] = []
  private offlineTimer: ReturnType<typeof setTimeout> | null = null

  resetDock() { this.dockDelta = 0 }

  addDockDelta(delta: number) { this.dockDelta += delta }

  getDockDelta() { return this.dockDelta }

  // Send batched dock delta on undock; returns { gold, game_over } or null on error
  async flushDock(): Promise<{ gold: number; game_over: boolean } | null> {
    if (this.dockDelta === 0) return null
    const delta = this.dockDelta
    this.dockDelta = 0
    return this.send(delta)
  }

  // Immediate send (pirate bribe); queues if offline
  async sendImmediate(delta: number): Promise<{ gold: number; game_over: boolean } | null> {
    try {
      const result = await this.send(delta)
      return result
    } catch {
      this.enqueueOffline(delta)
      return null
    }
  }

  private async send(delta: number): Promise<{ gold: number; game_over: boolean }> {
    return gameHttp.sync({ delta })
  }

  private enqueueOffline(delta: number) {
    this.offlineQueue.push(delta)
    if (this.offlineTimer) clearTimeout(this.offlineTimer)
    this.offlineTimer = setTimeout(() => this.flushOffline(), OFFLINE_TIMEOUT_MS)
  }

  private async flushOffline() {
    this.offlineTimer = null
    if (this.offlineQueue.length === 0) return
    const total = this.offlineQueue.reduce((s, d) => s + d, 0)
    this.offlineQueue = []
    try {
      await this.send(total)
    } catch {
      // silently drop after timeout — game has already resolved locally
    }
  }
}

// ---- GameService

class GameService {
  phase: GamePhase = 'title'
  player: IPlayer = makePlayer()
  ports: IPort[] = makePorts()
  pirates: IPirate[] = makePirates()
  toast: IToast | null = null
  private eventCheck = 0
  private nextEvent = 12
  private wreckTimer = 0
  private balanceSync = new BalanceSync()

  constructor() {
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

  get canDock(): boolean {
    return this.nearestPort.dist < DOCK_RANGE
  }

  get speed(): number {
    return Math.hypot(this.player.vx, this.player.vy)
  }

  get goods(): IGood[] {
    return GOODS
  }

  // ---- user actions

  start = async () => {
    try {
      const { gold } = await gameHttp.start()
      runInAction(() => { this.player = makePlayer(gold); this.phase = 'playing' })
    } catch {
      runInAction(() => { this.player = makePlayer(); this.phase = 'playing' })
    }
  }

  reset = async () => {
    runInAction(() => {
      this.ports = makePorts()
      this.pirates = makePirates()
      this.toast = null
      this.eventCheck = 0
      this.nextEvent = 12
      this.wreckTimer = 0
      this.balanceSync.resetDock()
    })
    try {
      const { gold } = await gameHttp.start()
      runInAction(() => { this.player = makePlayer(gold); this.phase = 'playing' })
    } catch {
      runInAction(() => { this.player = makePlayer(); this.phase = 'playing' })
    }
  }

  togglePause = () => {
    if (this.phase === 'playing') this.phase = 'paused'
    else if (this.phase === 'paused') this.phase = 'playing'
  }

  dock = () => {
    if (this.phase === 'playing' && this.canDock) {
      this.balanceSync.resetDock()
      this.phase = 'docked'
    }
  }

  undock = async () => {
    if (this.phase !== 'docked') return
    runInAction(() => { this.phase = 'playing' })
    try {
      const result = await this.balanceSync.flushDock()
      if (result) runInAction(() => this.applyServerBalance(result))
    } catch {
      // optimistic — local state already applied
    }
  }

  repair = () => {
    const { player } = this
    if (player.hull >= 100)        { this.showToast('Корпус уже цел');                 return }
    if (player.gold < REPAIR_COST) { this.showToast('Не хватает золота', 'danger');     return }
    this.player = { ...player, gold: player.gold - REPAIR_COST, hull: 100 }
    this.balanceSync.addDockDelta(-REPAIR_COST)
    this.showToast(`Корпус починен · −${REPAIR_COST}зл`, 'gold')
  }

  tradeBuy = (goodId: string) => {
    const { player } = this
    const price = this.nearestPort.port.prices[goodId]
    if (player.gold < price || player.hold.length >= player.holdCap) return
    this.player = { ...player, gold: player.gold - price, hold: [...player.hold, goodId] }
    this.balanceSync.addDockDelta(-price)
    const g = GOODS.find(x => x.id === goodId)!
    this.showToast(`Куплено: ${g.name} · −${price}зл`, 'danger')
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
    const g = GOODS.find(x => x.id === goodId)!
    this.showToast(`Продано: ${g.name} · +${price}зл`, 'gold')
    this.checkEndgame()
  }

  resolvePirateEvent = async (choice: PirateEventChoice) => {
    const { player } = this
    let bribeDelta = 0

    if (choice === 'fight') {
      if (Math.random() < 0.5) {
        this.loseCargoPct(0.4)
        this.showToast('Бой проигран · потеряно 40% груза', 'danger')
      } else {
        this.showToast('Отбились! Груз цел', 'gold')
      }
    } else if (choice === 'bribe') {
      if (player.gold < 50) { this.showToast('Не хватает золота на откуп', 'danger'); return }
      bribeDelta = -50
      this.player = { ...this.player, gold: this.player.gold - 50 }
      this.showToast('Откупились · −50зл', 'danger')
    } else {
      if (Math.random() < 0.7) {
        this.loseCargoPct(0.2)
        this.showToast('Ушли, но потеряли 20% груза', 'danger')
      } else {
        this.showToast('Оторвались! Груз цел', 'gold')
      }
    }

    this.player = { ...this.player, hull: Math.max(0, this.player.hull - 2) }
    this.phase = 'playing'

    if (bribeDelta !== 0) {
      const result = await this.balanceSync.sendImmediate(bribeDelta)
      if (result) runInAction(() => this.applyServerBalance(result))
    }

    runInAction(() => this.checkEndgame())
  }

  showToast = (message: string, kind: IToast['kind'] = 'default') => {
    this.toast = { id: Date.now(), message, kind }
  }

  // Called every frame from the application RAF loop
  tick = (dt: number, keys: Set<string>) => {
    if (this.phase !== 'playing') return
    this.tickPlayer(dt, keys)
    this.tickPirates(dt)
    this.maybeEvent(dt)
    this.tickWreck(dt)
    this.checkEndgame()
  }

  // ---- private

  private applyServerBalance = (result: { gold: number; game_over: boolean }) => {
    this.player = { ...this.player, gold: result.gold }
    if (result.game_over) {
      this.showToast('Казна пуста!', 'danger')
      this.phase = 'lose'
    }
  }

  private tickPlayer = (_dt: number, keys: Set<string>) => {
    let { x, y, vx, vy, heading, hull, gold, hold, holdCap, maxSpeed } = this.player
    let ax = 0, ay = 0

    if (keys.has('w') || keys.has('arrowup'))    ay -= 1
    if (keys.has('s') || keys.has('arrowdown'))  ay += 1
    if (keys.has('a') || keys.has('arrowleft'))  ax -= 1
    if ((keys.has('d') || keys.has('arrowright')) && !this.canDock) ax += 1

    if (ax || ay) {
      const m = Math.hypot(ax, ay)
      vx += (ax / m) * 0.18
      vy += (ay / m) * 0.18
      heading = Math.atan2(ay, ax)
    }

    vx *= 0.965
    vy *= 0.965

    const sp = Math.hypot(vx, vy)
    if (sp > maxSpeed) { vx *= maxSpeed / sp; vy *= maxSpeed / sp }

    x += vx;  y += vy
    if (x < 14)           { x = 14;           vx =  Math.abs(vx) * 0.4 }
    if (x > GAME_W - 14)  { x = GAME_W - 14;  vx = -Math.abs(vx) * 0.4 }
    if (y < 14)           { y = 14;           vy =  Math.abs(vy) * 0.4 }
    if (y > GAME_H - 14)  { y = GAME_H - 14;  vy = -Math.abs(vy) * 0.4 }

    this.player = { x, y, vx, vy, heading, hull, gold, hold, holdCap, maxSpeed }
  }

  private tickPirates = (dt: number) => {
    const { player } = this
    let pirateHit = false

    this.pirates = this.pirates.map(p => {
      let { x, y, heading, targetHeading, driftTimer, mode, speed, cooldown, bounceVx, bounceVy } = p
      if (cooldown > 0) cooldown -= dt

      const dx = player.x - x
      const dy = player.y - y
      const dist = Math.hypot(dx, dy)

      if (dist < PIRATE_CHASE_RANGE && cooldown <= 0) {
        mode = 'chase'
        targetHeading = Math.atan2(dy, dx)
      } else {
        if (mode === 'chase') { mode = 'drift'; driftTimer = 0 }
        driftTimer -= dt
        if (driftTimer <= 0) {
          targetHeading = heading + (Math.random() * 2 - 1) * (Math.PI / 2)
          driftTimer = 3 + Math.random() * 3
        }
      }

      let diff = targetHeading - heading
      while (diff > Math.PI)  diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      const turnRate = mode === 'chase' ? 0.045 : 0.025
      heading += Math.max(-turnRate, Math.min(turnRate, diff))

      x += Math.cos(heading) * speed + bounceVx
      y += Math.sin(heading) * speed + bounceVy
      bounceVx *= 0.85
      bounceVy *= 0.85

      if (x < 20)           { x = 20;           targetHeading = 0 }
      if (x > GAME_W - 20)  { x = GAME_W - 20;  targetHeading = Math.PI }
      if (y < 20)           { y = 20;           targetHeading = Math.PI / 2 }
      if (y > GAME_H - 20)  { y = GAME_H - 20;  targetHeading = -Math.PI / 2 }

      if (dist <= 22 && cooldown <= 0) {
        const ang = Math.atan2(y - player.y, x - player.x)
        bounceVx = Math.cos(ang) * 4
        bounceVy = Math.sin(ang) * 4
        cooldown = 4
        mode = 'drift'
        driftTimer = 2
        pirateHit = true
      }

      return { x, y, heading, targetHeading, driftTimer, mode, speed, cooldown, bounceVx, bounceVy }
    })

    if (pirateHit) this.phase = 'pirate-event'
  }

  private maybeEvent = (dt: number) => {
    this.eventCheck += dt
    if (this.eventCheck < this.nextEvent) return
    this.eventCheck = 0
    this.nextEvent = 10 + Math.random() * 10

    const r = Math.random()
    if (r < 0.15)      this.phase = 'pirate-event'
    else if (r < 0.25) this.triggerStorm()
    else if (r < 0.35) this.triggerFind()
  }

  private triggerStorm = () => {
    const { player } = this
    if (player.hold.length > 0) {
      const idx = Math.floor(Math.random() * player.hold.length)
      const lostId = player.hold[idx]
      const g = GOODS.find(x => x.id === lostId)!
      this.player = { ...player, hull: Math.max(0, player.hull - 2), hold: player.hold.filter((_, i) => i !== idx) }
      this.showToast(`Шторм! Потеряно: ${g.name}`, 'danger')
    } else {
      this.player = { ...player, hull: Math.max(0, player.hull - 2) }
      this.showToast('Шторм! Трюм пуст — груз не пострадал', 'danger')
    }
  }

  private triggerFind = () => {
    this.player = { ...this.player, gold: this.player.gold + 20, hull: Math.max(0, this.player.hull - 2) }
    this.showToast('Обломки у борта · +20зл', 'gold')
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

  private tickWreck = (dt: number) => {
    if (this.player.hull >= 30) { this.wreckTimer = 0; return }
    this.wreckTimer += dt
    if (this.wreckTimer < 10) return
    this.wreckTimer = 0
    const chance = (30 - this.player.hull) / 30
    if (Math.random() < chance) {
      this.player = { ...this.player, hull: 0 }
      this.showToast('Корабль идёт ко дну!', 'danger')
      this.phase = 'lose'
    }
  }

  private checkEndgame = () => {
    if (this.phase === 'win' || this.phase === 'lose') return
    if (this.player.gold >= WIN_GOLD) { this.phase = 'win'; return }
    if (this.player.hull <= 0) { this.phase = 'lose'; return }
    const minPrice = Math.min(...GOODS.map(g => g.min))
    const broke = this.player.gold < minPrice && this.player.hold.length === 0
    if (broke) this.phase = 'lose'
  }
}

export { GameService }
