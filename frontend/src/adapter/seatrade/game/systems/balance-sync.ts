import { requests } from '../../setup'
import { SYNC } from '../config'
import { gameSchema } from '../schema'

const gameHttp = requests(gameSchema)

class BalanceSync {
  private dockDelta = 0
  private offlineQueue: number[] = []
  private offlineTimer: ReturnType<typeof setTimeout> | null = null

  resetDock() { this.dockDelta = 0 }
  addDockDelta(delta: number) { this.dockDelta += delta }
  getDockDelta() { return this.dockDelta }

  async flushDock(): Promise<{ gold: number; game_over: boolean } | null> {
    if (this.dockDelta === 0) return null
    const delta = this.dockDelta
    this.dockDelta = 0
    return this.send(delta)
  }

  async sendImmediate(delta: number): Promise<{ gold: number; game_over: boolean } | null> {
    try {
      return await this.send(delta)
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
    this.offlineTimer = setTimeout(() => this.flushOffline(), SYNC.offlineTimeoutMs)
  }

  private async flushOffline() {
    this.offlineTimer = null
    if (this.offlineQueue.length === 0) return
    const total = this.offlineQueue.reduce((s, d) => s + d, 0)
    this.offlineQueue = []
    try { await this.send(total) } catch { /* drop */ }
  }
}

export { BalanceSync }
