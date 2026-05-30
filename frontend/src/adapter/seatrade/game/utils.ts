import type { IGood, IPort, IPlayer, IPirate } from '../../types'
import { PIRATE_MODE } from '../../types'
import { GOODS, PORT_DEFS, WORLD, PLAYER, PIRATE } from './constants'

export function rollPrices(): Record<string, number> {
  const prices: Record<string, number> = {}
  for (const g of GOODS) prices[g.id] = Math.floor(g.min + Math.random() * (g.max - g.min + 1))
  return prices
}

export function makePorts(): IPort[] {
  return PORT_DEFS.map(d => ({ ...d, prices: rollPrices() }))
}

export function makePlayer(gold: number = PLAYER.initialGold): IPlayer {
  return {
    x: WORLD.width / 2, y: WORLD.height / 2,
    vx: 0, vy: 0,
    heading: -Math.PI / 2,
    hull: PLAYER.maxHull,
    gold,
    hold: [],
    holdCap: PLAYER.holdCap,
    maxSpeed: PLAYER.maxSpeed,
  }
}

export function makeSinglePirate(index: number): IPirate {
  const s = PIRATE.spawns[index % PIRATE.spawns.length]
  return {
    x: s.x, y: s.y,
    heading: Math.random() * Math.PI * 2,
    targetHeading: Math.random() * Math.PI * 2,
    driftTimer: 0,
    mode: PIRATE_MODE.Drift,
    speed: PIRATE.speed,
    cooldown: 0,
    bounceVx: 0,
    bounceVy: 0,
  }
}

export function goodById(id: string): IGood {
  return GOODS.find(g => g.id === id)!
}
