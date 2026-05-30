import type { IPlayer } from '../../../types'
import { WORLD, PLAYER } from '../config'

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

class PlayerController {
  tick(player: IPlayer, keys: Set<string>, canDock: boolean): IPlayer {
    let { x, y, vx, vy, heading } = player
    const { hull, gold, hold, holdCap, maxSpeed } = player
    let ax = 0, ay = 0

    if (keys.has('w') || keys.has('arrowup'))    ay -= 1
    if (keys.has('s') || keys.has('arrowdown'))  ay += 1
    if (keys.has('a') || keys.has('arrowleft'))  ax -= 1
    if ((keys.has('d') || keys.has('arrowright')) && !canDock) ax += 1

    if (ax || ay) {
      const m = Math.hypot(ax, ay)
      vx += (ax / m) * PLAYER.accel
      vy += (ay / m) * PLAYER.accel
      heading = Math.atan2(ay, ax)
    }

    vx *= PLAYER.drag
    vy *= PLAYER.drag

    const sp = Math.hypot(vx, vy)
    if (sp > maxSpeed) { vx *= maxSpeed / sp; vy *= maxSpeed / sp }

    x += vx;  y += vy
    const pad = PLAYER.boundsPad
    if (x < pad)                { x = pad;                vx =  Math.abs(vx) * PLAYER.wallBounce }
    if (x > WORLD.width - pad)  { x = WORLD.width - pad;  vx = -Math.abs(vx) * PLAYER.wallBounce }
    if (y < pad)                { y = pad;                vy =  Math.abs(vy) * PLAYER.wallBounce }
    if (y > WORLD.height - pad) { y = WORLD.height - pad; vy = -Math.abs(vy) * PLAYER.wallBounce }

    return { x, y, vx, vy, heading, hull, gold, hold, holdCap, maxSpeed }
  }
}

export { PlayerController }
