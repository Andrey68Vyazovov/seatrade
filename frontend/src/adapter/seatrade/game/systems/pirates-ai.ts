import type { IPirate, IPlayer } from '../../../types'
import { PIRATE_MODE } from '../../../types'
import { WORLD, PIRATE } from '../config'

function makeSinglePirate(index: number): IPirate {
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

class PiratesAI {
  private spawnTimer = 0
  private invincibleTimer = 0

  reset() {
    this.spawnTimer = 0
    this.invincibleTimer = 0
  }

  grantInvincibility() {
    this.invincibleTimer = PIRATE.invincibleDuration
  }

  tick(pirates: IPirate[], player: IPlayer, dt: number): { pirates: IPirate[]; hit: boolean } {
    if (this.invincibleTimer > 0) {
      this.invincibleTimer = Math.max(0, this.invincibleTimer - dt)
    }

    let next = pirates
    if (next.length < PIRATE.maxCount) {
      this.spawnTimer += dt
      if (this.spawnTimer >= PIRATE.spawnInterval) {
        this.spawnTimer = 0
        next = [...next, makeSinglePirate(next.length)]
      }
    }

    const isInvincible = this.invincibleTimer > 0
    let hit = false

    next = next.map(p => {
      let { x, y, heading, targetHeading, driftTimer, mode, cooldown, bounceVx, bounceVy } = p
      const { speed } = p
      if (cooldown > 0) cooldown -= dt

      const dx = player.x - x
      const dy = player.y - y
      const dist = Math.hypot(dx, dy)

      if (!isInvincible && dist < PIRATE.chaseRange && cooldown <= 0) {
        mode = PIRATE_MODE.Chase
        targetHeading = Math.atan2(dy, dx)
      } else {
        if (mode === PIRATE_MODE.Chase) { mode = PIRATE_MODE.Drift; driftTimer = 0 }
        driftTimer -= dt
        if (driftTimer <= 0) {
          targetHeading = heading + (Math.random() * 2 - 1) * (Math.PI / 2)
          driftTimer = PIRATE.driftTimerMin + Math.random() * PIRATE.driftTimerVar
        }
      }

      let diff = targetHeading - heading
      while (diff > Math.PI)  diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      const turnRate = mode === PIRATE_MODE.Chase ? PIRATE.turnRateChase : PIRATE.turnRateDrift
      heading += Math.max(-turnRate, Math.min(turnRate, diff))

      x += Math.cos(heading) * speed + bounceVx
      y += Math.sin(heading) * speed + bounceVy
      bounceVx *= PIRATE.bounceDecay
      bounceVy *= PIRATE.bounceDecay

      const pad = PIRATE.boundsPad
      if (x < pad)                { x = pad;                targetHeading = 0 }
      if (x > WORLD.width - pad)  { x = WORLD.width - pad;  targetHeading = Math.PI }
      if (y < pad)                { y = pad;                targetHeading = Math.PI / 2 }
      if (y > WORLD.height - pad) { y = WORLD.height - pad; targetHeading = -Math.PI / 2 }

      if (!isInvincible && dist <= PIRATE.collisionDist && cooldown <= 0) {
        const ang = Math.atan2(y - player.y, x - player.x)
        bounceVx = Math.cos(ang) * PIRATE.hitBounce
        bounceVy = Math.sin(ang) * PIRATE.hitBounce
        cooldown = PIRATE.hitCooldown
        mode = PIRATE_MODE.Drift
        driftTimer = PIRATE.postHitDrift
        hit = true
      }

      return { x, y, heading, targetHeading, driftTimer, mode, speed, cooldown, bounceVx, bounceVy }
    })

    return { pirates: next, hit }
  }
}

export { PiratesAI }
