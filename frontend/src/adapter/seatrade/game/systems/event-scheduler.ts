import { EVENT } from '../config'

export type ScheduledEvent = 'pirate' | 'storm' | 'find' | null

class EventScheduler {
  private check: number = 0
  private next: number = EVENT.firstDelay

  reset() {
    this.check = 0
    this.next = EVENT.firstDelay
  }

  tick(dt: number): ScheduledEvent {
    this.check += dt
    if (this.check < this.next) return null

    this.check = 0
    this.next = EVENT.intervalMin + Math.random() * EVENT.intervalVar

    const r = Math.random()
    if (r < EVENT.pirateChance) return 'pirate'
    if (r < EVENT.stormChance)  return 'storm'
    if (r < EVENT.findChance)   return 'find'
    return null
  }
}

export { EventScheduler }
