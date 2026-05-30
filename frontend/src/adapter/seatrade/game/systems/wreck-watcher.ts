import { WRECK } from '../config'

class WreckWatcher {
  private timer = 0

  reset() {
    this.timer = 0
  }

  tick(dt: number, hull: number): boolean {
    if (hull >= WRECK.hullThreshold) { this.timer = 0; return false }
    this.timer += dt
    if (this.timer < WRECK.checkInterval) return false
    this.timer = 0
    const chance = (WRECK.hullThreshold - hull) / WRECK.hullThreshold
    return Math.random() < chance
  }
}

export { WreckWatcher }
