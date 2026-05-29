import type { IGood } from '../../types'

export const GOODS: IGood[] = [
  { id: 'fish',   name: 'Рыба',   icon: '🐟', min: 8,  max: 15 },
  { id: 'wood',   name: 'Лес',    icon: '🌲', min: 10, max: 18 },
  { id: 'coal',   name: 'Уголь',  icon: '⚫', min: 12, max: 20 },
  { id: 'wine',   name: 'Вино',   icon: '🍷', min: 25, max: 40 },
  { id: 'spices', name: 'Пряности', icon: '🌶️', min: 45, max: 80 },
]

export const PORT_DEFS = [
  { id: 'norwick',  name: 'Norwick',  x: 110, y: 110 },
  { id: 'saltreef', name: 'Saltreef', x: 770, y: 110 },
  { id: 'marrakar', name: 'Marrakar', x: 770, y: 550 },
  { id: 'driftbay', name: 'Driftbay', x: 110, y: 550 },
]

export const GAME_W = 880
export const GAME_H = 660
export const DOCK_RANGE = 50
export const MARKET_VIEW_RANGE = 220
export const REPAIR_COST = 30
export const PIRATE_CHASE_RANGE = 150
export const WIN_GOLD = 5000
export const INITIAL_GOLD = 200
export const HOLD_CAP = 6
