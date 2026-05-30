import type { IGood } from '../../../types'

export const WORLD = {
  width:  880,
  height: 660,
} as const

export const GOODS: IGood[] = [
  { id: 'fish',   name: 'Рыба',     icon: '🐟', min: 8,  max: 15 },
  { id: 'wood',   name: 'Лес',      icon: '🌲', min: 10, max: 18 },
  { id: 'coal',   name: 'Уголь',    icon: '⚫', min: 12, max: 20 },
  { id: 'wine',   name: 'Вино',     icon: '🍷', min: 25, max: 40 },
  { id: 'spices', name: 'Пряности', icon: '🌶️', min: 45, max: 80 },
]

export const PORT_DEFS = [
  { id: 'norwick',  name: 'Norwick',  x: 110, y: 110 },
  { id: 'saltreef', name: 'Saltreef', x: 770, y: 110 },
  { id: 'marrakar', name: 'Marrakar', x: 770, y: 550 },
  { id: 'driftbay', name: 'Driftbay', x: 110, y: 550 },
]
