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

export const WRECK = {
  hullThreshold: 30,
  checkInterval: 10,
} as const
