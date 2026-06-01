import type { IGood, IPort } from '../../../types'
import { PRICE } from '../config'

type DirMap = Record<string, 1 | -1>

class PriceTicker {
  private elapsed: number = 0
  private dirs: Map<string, DirMap> = new Map()

  init(ports: IPort[], goods: IGood[]) {
    this.elapsed = 0
    this.dirs.clear()
    for (const port of ports) {
      const dir: DirMap = {}
      for (const g of goods) dir[g.id] = Math.random() < 0.5 ? 1 : -1
      this.dirs.set(port.id, dir)
    }
  }

  reset() {
    this.elapsed = 0
    this.dirs.clear()
  }

  tick(dt: number, ports: IPort[], goods: IGood[]): IPort[] | null {
    this.elapsed += dt
    if (this.elapsed < PRICE.tickInterval) return null
    this.elapsed = 0

    return ports.map(port => {
      const dir = this.dirs.get(port.id) ?? {}
      const prices: Record<string, number> = { ...port.prices }

      for (const g of goods) {
        const current = prices[g.id] ?? Math.floor((g.min + g.max) / 2)
        const maxStep = Math.max(1, Math.floor((g.max - g.min) * PRICE.stepPct))
        const step = 1 + Math.floor(Math.random() * maxStep)
        let d: 1 | -1 = (dir[g.id] ?? 1) as 1 | -1
        if (Math.random() < PRICE.flipChance) d = d === 1 ? -1 : 1

        let next = current + d * step
        if (next > g.max) { next = g.max; d = -1 }
        else if (next < g.min) { next = g.min; d = 1 }
        dir[g.id] = d
        prices[g.id] = next
      }
      this.dirs.set(port.id, dir)
      return { ...port, prices }
    })
  }
}

export { PriceTicker }
