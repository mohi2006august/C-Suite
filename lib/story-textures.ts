import { CanvasTexture, SRGBColorSpace } from "three";

export function makeStudioShadowTexture(): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
  grad.addColorStop(0, "rgba(17, 17, 17, 0.28)");
  grad.addColorStop(0.5, "rgba(17, 17, 17, 0.11)");
  grad.addColorStop(1, "rgba(17, 17, 17, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeCadCalloutTexture(
  primary: string,
  secondary = "",
  darkMode = false,
  accentRed = false,
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 104;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  const bg = darkMode ? "#181816" : "#F4F3EF";
  const fg = darkMode ? "#EDEBE6" : "#111111";
  const border = accentRed
    ? "#C81E1E"
    : darkMode
      ? "rgba(237,235,230,0.45)"
      : "rgba(17,17,17,0.38)";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 104);

  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 100);

  if (accentRed) {
    ctx.fillStyle = "#C81E1E";
    ctx.fillRect(2, 2, 12, 100);
  }

  ctx.fillStyle = fg;
  ctx.font = '600 32px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textBaseline = "middle";
  ctx.fillText(primary, accentRed ? 28 : 22, secondary ? 38 : 54);

  if (secondary) {
    ctx.fillStyle = darkMode ? "#9E9B93" : "#5A5852";
    ctx.font = '500 20px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(secondary, accentRed ? 28 : 22, 76);
  }

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeMinimalTagTexture(
  label: string,
  darkMode = false,
  active = false,
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 440;
  c.height = 84;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  const bg = active ? "#111111" : darkMode ? "#181816" : "#F4F3EF";
  const fg = active ? "#EDEBE6" : darkMode ? "#EDEBE6" : "#111111";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 440, 84);
  ctx.strokeStyle = active
    ? "#C81E1E"
    : darkMode
      ? "rgba(237,235,230,0.4)"
      : "rgba(17,17,17,0.34)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 436, 80);

  if (active) {
    ctx.fillStyle = "#C81E1E";
    ctx.fillRect(2, 2, 12, 80);
  }

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '600 30px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(label, 224, 44);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeLaptopScreenTexture(
  title: string,
  metric: string,
  accent: string,
  sub = "VOLT MOTORS · Q3",
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#181816";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = "rgba(237,235,230,0.22)";
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 508, 316);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = "#EDEBE6";
  ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(title, 20, 30);

  ctx.fillStyle = "rgba(237,235,230,0.85)";
  ctx.textAlign = "right";
  ctx.font = '400 14px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(sub, 492, 29);
  ctx.textAlign = "left";

  ctx.fillStyle = "#EDEBE6";
  ctx.font = '600 40px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(metric, 20, 114);

  const bars = [0.42, 0.68, 0.56, 0.88, 0.72, 0.94];
  bars.forEach((h, i) => {
    const bx = 24 + i * 78;
    const bh = h * 116;
    ctx.fillStyle = i === bars.length - 1 ? "#C81E1E" : "#3A3A36";
    ctx.fillRect(bx, 286 - bh, 50, bh);
  });

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makePlaqueTexture(
  label: string,
  sublabel = "",
  bg = "#F4F3EF",
  fg = "#111111",
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = "rgba(17,17,17,0.34)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 140);

  ctx.fillStyle = "#C81E1E";
  ctx.fillRect(2, 2, 10, 140);

  ctx.fillStyle = fg;
  ctx.textAlign = "left";
  ctx.font = '600 34px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(label, 28, sublabel ? 62 : 84);

  if (sublabel) {
    ctx.fillStyle = "#5A5852";
    ctx.font = '500 20px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(sublabel, 28, 104);
  }

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeStockWallTexture(
  headline: string,
  statusText: string,
  isShock: boolean,
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 280;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#161614";
  ctx.fillRect(0, 0, 1024, 280);

  ctx.strokeStyle = "rgba(237,235,230,0.12)";
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 1016, 272);

  for (let y = 56; y < 280; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  ctx.fillStyle = isShock ? "#C81E1E" : "#2D2D2A";
  ctx.fillRect(28, 28, 520, 44);
  ctx.fillStyle = "#EDEBE6";
  ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(statusText, 44, 57);

  ctx.fillStyle = "#EDEBE6";
  ctx.font = '600 34px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(headline, 28, 134);

  ctx.fillStyle = "#9E9B93";
  ctx.font = '400 20px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText("LIVE EXCHANGE · 60 EV COMPANIES · CONTROL ROOM AUDIT PROTECTED", 28, 212);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeSymbolDiscTexture(
  symbol: string,
  bg = "#F4F3EF",
  fg = "#111111",
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 192;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 192, 192);
  ctx.strokeStyle = "#C81E1E";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 172, 172);

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.font = '600 80px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(symbol, 96, 124);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

export function makeTelemetryBoardTexture(
  kicker: string,
  title: string,
  rows: string[],
  accentHex = "#C81E1E",
): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#F4F3EF";
  ctx.fillRect(0, 0, 768, 384);

  ctx.strokeStyle = "rgba(17,17,17,0.3)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 764, 380);

  ctx.fillStyle = accentHex;
  ctx.fillRect(28, 24, 340, 36);
  ctx.fillStyle = "#EDEBE6";
  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(kicker, 42, 48);

  ctx.fillStyle = "#111111";
  ctx.font = '600 34px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(title, 28, 110);

  ctx.strokeStyle = "rgba(17,17,17,0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, 140);
  ctx.lineTo(740, 140);
  ctx.stroke();

  rows.slice(0, 4).forEach((line, idx) => {
    const y = 190 + idx * 48;
    ctx.fillStyle = idx === 0 ? "#111111" : "#5A5852";
    ctx.font = '500 22px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(`${String(idx + 1).padStart(2, "0")} // ${line}`, 32, y);
  });

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
