import { makeAutoObservable, runInAction } from "mobx";

import type {
  GamePhase,
  IGood,
  IPort,
  IPlayer,
  IPirate,
  PirateEventChoice,
} from "../../types";
import { PHASE, PIRATE_CHOICE, PIRATE_MODE, TOAST_KIND } from "../../types";
import {
  GOODS,
  WORLD,
  PLAYER,
  ECONOMY,
  PIRATE,
  EVENT,
  ENCOUNTER,
  WRECK,
} from "./constants";
import { makePorts, makePlayer, makeSinglePirate, goodById } from "./utils";
import { gameMessages as M } from "./messages";
import { BalanceSync } from "./balance-sync";
import { requests } from "../setup";
import { gameSchema } from "./schema";
import type { ToastService } from "../toast";

const gameHttp = requests(gameSchema);

class GameService {
  phase: GamePhase = PHASE.Title;
  player: IPlayer = makePlayer();
  ports: IPort[] = makePorts();
  pirates: IPirate[] = [];
  private eventCheck: number = 0;
  private nextEvent: number = EVENT.firstDelay;
  private wreckTimer: number = 0;
  private pirateSpawnTimer: number = 0;
  private playerInvincibleTimer: number = 0;
  private balanceSync = new BalanceSync();

  constructor(private toasts: ToastService) {
    makeAutoObservable(this);
  }

  get nearestPort(): { port: IPort; dist: number } {
    let best = this.ports[0];
    let bestD = Infinity;
    for (const p of this.ports) {
      const d = Math.hypot(p.x - this.player.x, p.y - this.player.y);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return { port: best, dist: bestD };
  }

  get canDock(): boolean {
    return this.nearestPort.dist < ECONOMY.dockRange;
  }

  get speed(): number {
    return Math.hypot(this.player.vx, this.player.vy);
  }

  get goods(): IGood[] {
    return GOODS;
  }

  start = async () => {
    try {
      const { gold } = await gameHttp.start();
      runInAction(() => {
        this.player = makePlayer(gold);
        this.phase = PHASE.Playing;
      });
    } catch {
      runInAction(() => {
        this.player = makePlayer();
        this.phase = PHASE.Playing;
      });
    }
  };

  reset = async () => {
    runInAction(() => {
      this.ports = makePorts();
      this.pirates = [];
      this.eventCheck = 0;
      this.nextEvent = EVENT.firstDelay;
      this.wreckTimer = 0;
      this.pirateSpawnTimer = 0;
      this.playerInvincibleTimer = 0;
      this.balanceSync.resetDock();
    });
    try {
      const { gold } = await gameHttp.start();
      runInAction(() => {
        this.player = makePlayer(gold);
        this.phase = PHASE.Playing;
      });
    } catch {
      runInAction(() => {
        this.player = makePlayer();
        this.phase = PHASE.Playing;
      });
    }
  };

  togglePause = () => {
    if (this.phase === PHASE.Playing) this.phase = PHASE.Paused;
    else if (this.phase === PHASE.Paused) this.phase = PHASE.Playing;
  };

  dock = () => {
    if (this.phase === PHASE.Playing && this.canDock) {
      this.balanceSync.resetDock();
      this.phase = PHASE.Docked;
    }
  };

  undock = async () => {
    if (this.phase !== PHASE.Docked) return;
    runInAction(() => {
      this.phase = PHASE.Playing;
    });
    try {
      const result = await this.balanceSync.flushDock();
      if (result) runInAction(() => this.applyServerBalance(result));
    } catch {
      /* optimistic */
    }
  };

  repair = () => {
    const { player } = this;
    if (player.hull >= PLAYER.maxHull) {
      this.toasts.show(M.repair.alreadyFull);
      return;
    }
    if (player.gold < ECONOMY.repairCost) {
      this.toasts.show(M.repair.notEnoughGold, TOAST_KIND.Danger);
      return;
    }
    this.player = {
      ...player,
      gold: player.gold - ECONOMY.repairCost,
      hull: PLAYER.maxHull,
    };
    this.balanceSync.addDockDelta(-ECONOMY.repairCost);
    this.toasts.show(M.repair.success(ECONOMY.repairCost), TOAST_KIND.Gold);
  };

  tradeBuy = (goodId: string) => {
    const { player } = this;
    const price = this.nearestPort.port.prices[goodId];
    if (player.gold < price || player.hold.length >= player.holdCap) return;
    this.player = {
      ...player,
      gold: player.gold - price,
      hold: [...player.hold, goodId],
    };
    this.balanceSync.addDockDelta(-price);
    this.toasts.show(
      M.trade.bought(goodById(goodId).name, price),
      TOAST_KIND.Danger
    );
    this.checkEndgame();
  };

  tradeSell = (goodId: string) => {
    const { player } = this;
    const price = this.nearestPort.port.prices[goodId];
    const idx = player.hold.indexOf(goodId);
    if (idx < 0) return;
    const hold = [...player.hold];
    hold.splice(idx, 1);
    this.player = { ...player, gold: player.gold + price, hold };
    this.balanceSync.addDockDelta(price);
    this.toasts.show(
      M.trade.sold(goodById(goodId).name, price),
      TOAST_KIND.Gold
    );
    this.checkEndgame();
  };

  resolvePirateEvent = async (choice: PirateEventChoice) => {
    const { player } = this;
    let bribeDelta = 0;

    if (choice === PIRATE_CHOICE.Fight) {
      if (Math.random() < ENCOUNTER.fightLoseChance) {
        this.loseCargoPct(ENCOUNTER.fightCargoLossPct);
        this.toasts.show(
          M.pirate.fightLost(Math.round(ENCOUNTER.fightCargoLossPct * 100)),
          TOAST_KIND.Danger
        );
      } else {
        this.toasts.show(M.pirate.fightWon, TOAST_KIND.Gold);
      }
    } else if (choice === PIRATE_CHOICE.Bribe) {
      if (player.gold < ENCOUNTER.bribeCost) {
        this.toasts.show(M.pirate.notEnoughGoldBribe, TOAST_KIND.Danger);
        return;
      }
      bribeDelta = -ENCOUNTER.bribeCost;
      this.player = {
        ...this.player,
        gold: this.player.gold - ENCOUNTER.bribeCost,
      };
      this.toasts.show(M.pirate.bribed(ENCOUNTER.bribeCost), TOAST_KIND.Danger);
    } else {
      if (Math.random() < ENCOUNTER.fleeLoseChance) {
        this.loseCargoPct(ENCOUNTER.fleeCargoLossPct);
        this.toasts.show(
          M.pirate.fleeLost(Math.round(ENCOUNTER.fleeCargoLossPct * 100)),
          TOAST_KIND.Danger
        );
      } else {
        this.toasts.show(M.pirate.fleeWon, TOAST_KIND.Gold);
      }
    }

    this.player = {
      ...this.player,
      hull: Math.max(0, this.player.hull - EVENT.hullDamage),
    };
    this.playerInvincibleTimer = PIRATE.invincibleDuration;
    this.phase = PHASE.Playing;

    if (bribeDelta !== 0) {
      const result = await this.balanceSync.sendImmediate(bribeDelta);
      if (result) runInAction(() => this.applyServerBalance(result));
    }

    runInAction(() => this.checkEndgame());
  };

  tick = (dt: number, keys: Set<string>) => {
    if (this.phase !== "playing") return;
    this.tickPlayer(dt, keys);
    this.tickPirateSpawner(dt);
    this.tickInvincible(dt);
    this.tickPirates(dt);
    this.maybeEvent(dt);
    this.tickWreck(dt);
    this.checkEndgame();
  };

  private applyServerBalance = (result: {
    gold: number;
    game_over: boolean;
  }) => {
    this.player = { ...this.player, gold: result.gold };
    if (result.game_over) {
      this.toasts.show(M.endgame.treasuryEmpty, TOAST_KIND.Danger);
      this.phase = PHASE.Lose;
    }
  };

  private tickPirateSpawner = (dt: number) => {
    if (this.pirates.length >= PIRATE.maxCount) return;
    this.pirateSpawnTimer += dt;
    if (this.pirateSpawnTimer >= PIRATE.spawnInterval) {
      this.pirateSpawnTimer = 0;
      this.pirates = [...this.pirates, makeSinglePirate(this.pirates.length)];
    }
  };

  private tickInvincible = (dt: number) => {
    if (this.playerInvincibleTimer > 0) {
      this.playerInvincibleTimer = Math.max(0, this.playerInvincibleTimer - dt);
    }
  };

  private tickPlayer = (_dt: number, keys: Set<string>) => {
    let { x, y, vx, vy, heading } = this.player;
    const { hull, gold, hold, holdCap, maxSpeed } = this.player;
    let ax = 0,
      ay = 0;

    if (keys.has("w") || keys.has("arrowup")) ay -= 1;
    if (keys.has("s") || keys.has("arrowdown")) ay += 1;
    if (keys.has("a") || keys.has("arrowleft")) ax -= 1;
    if ((keys.has("d") || keys.has("arrowright")) && !this.canDock) ax += 1;

    if (ax || ay) {
      const m = Math.hypot(ax, ay);
      vx += (ax / m) * PLAYER.accel;
      vy += (ay / m) * PLAYER.accel;
      heading = Math.atan2(ay, ax);
    }

    vx *= PLAYER.drag;
    vy *= PLAYER.drag;

    const sp = Math.hypot(vx, vy);
    if (sp > maxSpeed) {
      vx *= maxSpeed / sp;
      vy *= maxSpeed / sp;
    }

    x += vx;
    y += vy;
    const pad = PLAYER.boundsPad;
    if (x < pad) {
      x = pad;
      vx = Math.abs(vx) * PLAYER.wallBounce;
    }
    if (x > WORLD.width - pad) {
      x = WORLD.width - pad;
      vx = -Math.abs(vx) * PLAYER.wallBounce;
    }
    if (y < pad) {
      y = pad;
      vy = Math.abs(vy) * PLAYER.wallBounce;
    }
    if (y > WORLD.height - pad) {
      y = WORLD.height - pad;
      vy = -Math.abs(vy) * PLAYER.wallBounce;
    }

    this.player = {
      x,
      y,
      vx,
      vy,
      heading,
      hull,
      gold,
      hold,
      holdCap,
      maxSpeed,
    };
  };

  private tickPirates = (dt: number) => {
    const { player } = this;
    const isInvincible = this.playerInvincibleTimer > 0;
    let pirateHit = false;

    this.pirates = this.pirates.map((p) => {
      let {
        x,
        y,
        heading,
        targetHeading,
        driftTimer,
        mode,
        cooldown,
        bounceVx,
        bounceVy,
      } = p;
      const { speed } = p;
      if (cooldown > 0) cooldown -= dt;

      const dx = player.x - x;
      const dy = player.y - y;
      const dist = Math.hypot(dx, dy);

      if (!isInvincible && dist < PIRATE.chaseRange && cooldown <= 0) {
        mode = PIRATE_MODE.Chase;
        targetHeading = Math.atan2(dy, dx);
      } else {
        if (mode === PIRATE_MODE.Chase) {
          mode = PIRATE_MODE.Drift;
          driftTimer = 0;
        }
        driftTimer -= dt;
        if (driftTimer <= 0) {
          targetHeading = heading + (Math.random() * 2 - 1) * (Math.PI / 2);
          driftTimer =
            PIRATE.driftTimerMin + Math.random() * PIRATE.driftTimerVar;
        }
      }

      let diff = targetHeading - heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turnRate =
        mode === PIRATE_MODE.Chase
          ? PIRATE.turnRateChase
          : PIRATE.turnRateDrift;
      heading += Math.max(-turnRate, Math.min(turnRate, diff));

      x += Math.cos(heading) * speed + bounceVx;
      y += Math.sin(heading) * speed + bounceVy;
      bounceVx *= PIRATE.bounceDecay;
      bounceVy *= PIRATE.bounceDecay;

      const pad = PIRATE.boundsPad;
      if (x < pad) {
        x = pad;
        targetHeading = 0;
      }
      if (x > WORLD.width - pad) {
        x = WORLD.width - pad;
        targetHeading = Math.PI;
      }
      if (y < pad) {
        y = pad;
        targetHeading = Math.PI / 2;
      }
      if (y > WORLD.height - pad) {
        y = WORLD.height - pad;
        targetHeading = -Math.PI / 2;
      }

      if (!isInvincible && dist <= PIRATE.collisionDist && cooldown <= 0) {
        const ang = Math.atan2(y - player.y, x - player.x);
        bounceVx = Math.cos(ang) * PIRATE.hitBounce;
        bounceVy = Math.sin(ang) * PIRATE.hitBounce;
        cooldown = PIRATE.hitCooldown;
        mode = PIRATE_MODE.Drift;
        driftTimer = PIRATE.postHitDrift;
        pirateHit = true;
      }

      return {
        x,
        y,
        heading,
        targetHeading,
        driftTimer,
        mode,
        speed,
        cooldown,
        bounceVx,
        bounceVy,
      };
    });

    if (pirateHit) this.phase = PHASE.PirateEvent;
  };

  private maybeEvent = (dt: number) => {
    this.eventCheck += dt;
    if (this.eventCheck < this.nextEvent) return;
    this.eventCheck = 0;
    this.nextEvent = EVENT.intervalMin + Math.random() * EVENT.intervalVar;

    const r = Math.random();
    if (r < EVENT.pirateChance) this.phase = PHASE.PirateEvent;
    else if (r < EVENT.stormChance) this.triggerStorm();
    else if (r < EVENT.findChance) this.triggerFind();
  };

  private triggerStorm = () => {
    const { player } = this;
    if (player.hold.length > 0) {
      const idx = Math.floor(Math.random() * player.hold.length);
      const lostId = player.hold[idx];
      this.player = {
        ...player,
        hull: Math.max(0, player.hull - EVENT.hullDamage),
        hold: player.hold.filter((_, i) => i !== idx),
      };
      this.toasts.show(
        M.storm.cargoLost(goodById(lostId).name),
        TOAST_KIND.Danger
      );
    } else {
      this.player = {
        ...player,
        hull: Math.max(0, player.hull - EVENT.hullDamage),
      };
      this.toasts.show(M.storm.holdEmpty, TOAST_KIND.Danger);
    }
  };

  private triggerFind = () => {
    this.player = {
      ...this.player,
      gold: this.player.gold + EVENT.findReward,
      hull: Math.max(0, this.player.hull - EVENT.hullDamage),
    };
    this.toasts.show(M.find(EVENT.findReward), TOAST_KIND.Gold);
  };

  private loseCargoPct = (pct: number) => {
    const { player } = this;
    const lose = Math.ceil(player.hold.length * pct);
    const hold = [...player.hold];
    for (let i = 0; i < lose && hold.length > 0; i++) {
      hold.splice(Math.floor(Math.random() * hold.length), 1);
    }
    this.player = { ...player, hold };
  };

  private tickWreck = (dt: number) => {
    if (this.player.hull >= WRECK.hullThreshold) {
      this.wreckTimer = 0;
      return;
    }
    this.wreckTimer += dt;
    if (this.wreckTimer < WRECK.checkInterval) return;
    this.wreckTimer = 0;
    const chance =
      (WRECK.hullThreshold - this.player.hull) / WRECK.hullThreshold;
    if (Math.random() < chance) {
      this.player = { ...this.player, hull: 0 };
      this.toasts.show(M.endgame.wreck, TOAST_KIND.Danger);
      this.phase = PHASE.Lose;
    }
  };

  private checkEndgame = () => {
    if (this.phase === PHASE.Win || this.phase === PHASE.Lose) return;
    if (this.player.gold >= ECONOMY.winGold) {
      this.phase = PHASE.Win;
      return;
    }
    if (this.player.hull <= 0) {
      this.phase = PHASE.Lose;
      return;
    }
    const minPrice = Math.min(...GOODS.map((g) => g.min));
    const broke = this.player.gold < minPrice && this.player.hold.length === 0;
    if (broke) this.phase = PHASE.Lose;
  };
}

export { GameService };
