import type { IGood } from '../../types'

// Data ----------------------------------------------------------------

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

// Config groups -------------------------------------------------------

export const WORLD = {
  width:  880,
  height: 660,
} as const

export const PLAYER = {
  initialGold: 200,
  holdCap:     6,
  maxHull:     100,
  maxSpeed:    5,
  accel:       0.18,
  drag:        0.965,
  boundsPad:   14,
  wallBounce:  0.4,
} as const

export const ECONOMY = {
  dockRange:       50,
  marketViewRange: 220,
  repairCost:      30,
  winGold:         5000,
} as const

export const PIRATE = {
  maxCount:           3,
  spawnInterval:      30,
  invincibleDuration: 3,
  spawns: [
    { x: 440, y: 200 },
    { x: 200, y: 420 },
    { x: 660, y: 380 },
  ],
  speed:          2,
  chaseRange:     150,
  turnRateChase:  0.045,
  turnRateDrift:  0.025,
  bounceDecay:    0.85,
  boundsPad:      20,
  collisionDist:  22,
  hitBounce:      4,
  hitCooldown:    4,
  driftTimerMin:  3,
  driftTimerVar:  3,
  postHitDrift:   2,
} as const

export const EVENT = {
  firstDelay:   12,
  intervalMin:  10,
  intervalVar:  10,
  pirateChance: 0.15,
  stormChance:  0.25,
  findChance:   0.35,
  hullDamage:   2,
  findReward:   20,
} as const

export const ENCOUNTER = {
  bribeCost:         50,
  fightLoseChance:   0.5,
  fightCargoLossPct: 0.4,
  fleeLoseChance:    0.7,
  fleeCargoLossPct:  0.2,
} as const

export const WRECK = {
  hullThreshold: 30,
  checkInterval: 10,
} as const

export const SYNC = {
  offlineTimeoutMs: 10_000,
} as const
