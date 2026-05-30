import type { IGood, IPort } from '../../types'
import { GOODS, PORT_DEFS } from './config'

export function rollPrices(): Record<string, number> {
  const prices: Record<string, number> = {}
  for (const g of GOODS) prices[g.id] = Math.floor(g.min + Math.random() * (g.max - g.min + 1))
  return prices
}

export function makePorts(): IPort[] {
  return PORT_DEFS.map(d => ({ ...d, prices: rollPrices() }))
}

export function goodById(id: string): IGood {
  return GOODS.find(g => g.id === id)!
}
