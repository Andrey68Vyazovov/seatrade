import type { IGood, IPort } from '../../types'
import { PORT_DEFS } from './config'

export function rollPrices(goods: IGood[]): Record<string, number> {
  const prices: Record<string, number> = {}
  for (const g of goods) prices[g.id] = Math.floor(g.min + Math.random() * (g.max - g.min + 1))
  return prices
}

export function makePorts(goods: IGood[]): IPort[] {
  return PORT_DEFS.map(d => ({ ...d, prices: rollPrices(goods) }))
}

export function goodById(id: string, goods: IGood[]): IGood {
  return goods.find(g => g.id === id)!
}
