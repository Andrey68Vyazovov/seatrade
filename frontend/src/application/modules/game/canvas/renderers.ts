import type { IPlayer, IPort, IPirate } from "@/adapter/types";
import { WORLD, ECONOMY, PIRATE } from "@/adapter/seatrade/game/constants";
import { C } from "../theme";

export function render(
  ctx: CanvasRenderingContext2D,
  player: IPlayer,
  ports: IPort[],
  pirates: IPirate[],
  t: number
) {
  drawSea(ctx, t);
  drawPorts(ctx, ports, player);
  for (const pirate of pirates) drawPirate(ctx, pirate, player);
  drawPlayer(ctx, player);
}

function drawSea(ctx: CanvasRenderingContext2D, t: number) {
  const g = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  g.addColorStop(0, C.seaTop);
  g.addColorStop(0.5, C.seaMid);
  g.addColorStop(1, C.seaBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = C.wave;
  ctx.lineWidth = 1;
  for (let y = 20; y < WORLD.height; y += 24) {
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 8) {
      const dy = Math.sin(x * 0.018 + t * 0.0015 + y * 0.07) * 2.2;
      if (x === 0) ctx.moveTo(x, y + dy);
      else ctx.lineTo(x, y + dy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.06;
  for (let y = 8; y < WORLD.height; y += 18) {
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 10) {
      const dy = Math.sin(x * 0.025 - t * 0.001 + y * 0.05) * 1.4;
      if (x === 0) ctx.moveTo(x, y + dy);
      else ctx.lineTo(x, y + dy);
    }
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.04;
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  for (let x = 0; x < WORLD.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD.height);
    ctx.stroke();
  }
  for (let y = 0; y < WORLD.height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPorts(
  ctx: CanvasRenderingContext2D,
  ports: IPort[],
  player: IPlayer
) {
  for (const p of ports) {
    const dist = Math.hypot(p.x - player.x, p.y - player.y);
    const near = dist < ECONOMY.dockRange * 1.5;

    ctx.save();

    ctx.fillStyle = C.portOuter;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.portInner;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = C.portPaving;
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        if (i * i + j * j <= 8)
          ctx.fillRect(p.x + i * 4 - 2, p.y + j * 4 - 2, 4, 4);
      }
    }

    ctx.fillStyle = C.portMast;
    ctx.fillRect(p.x - 1, p.y - 14, 2, 18);
    ctx.fillStyle = near ? C.portFlagNear : C.portFlagDim;
    ctx.fillRect(p.x, p.y - 14, 8, 5);

    if (dist < ECONOMY.dockRange) {
      ctx.strokeStyle = C.dockRange;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, ECONOMY.dockRange, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = near ? C.portLabelNear : C.portLabelDim;
    ctx.font = C.portFont;
    ctx.textAlign = "center";
    ctx.fillText(p.name.toUpperCase(), p.x, p.y + 50);

    ctx.restore();
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: IPlayer) {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.heading + Math.PI / 2);

  ctx.fillStyle = C.shipWake;
  ctx.beginPath();
  ctx.moveTo(-6, 10);
  ctx.quadraticCurveTo(0, 28, 6, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = C.shipHull;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(11, 12);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = C.shipSail;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(7, 6);
  ctx.lineTo(-7, 6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = C.shipMast;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 10);
  ctx.stroke();

  ctx.restore();
}

function drawPirate(
  ctx: CanvasRenderingContext2D,
  p: IPirate,
  player: IPlayer
) {
  const dist = Math.hypot(player.x - p.x, player.y - p.y);

  if (dist < PIRATE.chaseRange) {
    ctx.save();
    ctx.strokeStyle = C.pirateRange;
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.heading + Math.PI / 2);

  ctx.fillStyle = C.pirateHull;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(10, 11);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = C.pirateDeck;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(7, 5);
  ctx.lineTo(-7, 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = C.pirateFlag;
  ctx.beginPath();
  ctx.arc(0, -3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2.5, 0, 5, 1.2);

  ctx.restore();
}
