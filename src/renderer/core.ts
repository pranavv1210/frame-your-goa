import { rng } from "../lib/seed";
import type { RenderFrameInput } from "../types";
import { colors, modeCopy } from "./palette";

type Ctx = CanvasRenderingContext2D;

const size = 1080;

export async function renderFrame(input: RenderFrameInput): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  drawArtwork(ctx, input);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG export failed"))), "image/png", 0.96);
  });
}

export function drawArtwork(ctx: Ctx, input: RenderFrameInput): void {
  const rand = rng(`${input.seed}:${input.format}`);
  const variant = Math.floor(rand() * 3);
  drawModeBase(ctx, input, variant, rand);
  if (input.format === "pfp") {
    drawPfp(ctx, input, variant, rand);
  } else {
    drawBuilderId(ctx, input, variant, rand);
  }
  drawGrain(ctx, rand);
}

function drawModeBase(ctx: Ctx, input: RenderFrameInput, variant: number, rand: () => number): void {
  const copy = modeCopy[input.mode];
  ctx.fillStyle = copy.base;
  ctx.fillRect(0, 0, size, size);
  if (input.mode === "sun") drawSun(ctx, variant, rand);
  if (input.mode === "night") drawNight(ctx, variant, rand);
  if (input.mode === "carnival") drawCarnival(ctx, variant, rand);
  if (input.mode === "monsoon") drawMonsoon(ctx, variant, rand);
  if (input.mode === "heritage") drawHeritage(ctx, variant, rand);
  if (input.mode === "coast") drawCoast(ctx, variant, rand);
}

function drawBuilderId(ctx: Ctx, input: RenderFrameInput, variant: number, rand: () => number): void {
  const copy = modeCopy[input.mode];
  const photoBox = variant === 0 ? { x: 118, y: 165, w: 690, h: 690 } : variant === 1 ? { x: 72, y: 210, w: 710, h: 650 } : { x: 210, y: 125, w: 650, h: 710 };
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.42)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 18;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = colors.cream;
  ctx.fillRect(photoBox.x - 14, photoBox.y - 14, photoBox.w + 28, photoBox.h + 28);
  ctx.restore();
  drawImageCover(ctx, input.photo, photoBox.x, photoBox.y, photoBox.w, photoBox.h);
  colorGrade(ctx, photoBox, input.mode);
  drawHalftone(ctx, photoBox.x + photoBox.w - 170, photoBox.y + 28, 135, copy.accent);

  ctx.fillStyle = colors.surface;
  ctx.fillRect(58, 842, 964, 188);
  ctx.fillStyle = copy.accent;
  ctx.fillRect(58, 814, 282 + rand() * 170, 42);
  ctx.fillStyle = input.mode === "heritage" ? colors.green : colors.cream;
  text(ctx, "BUILDER ID", 74, 93, 90, "Bebas Neue", "left", colors.surface);
  text(ctx, "HH GOA", 973, 140, 92, "Bebas Neue", "right", colors.surface);
  verticalText(ctx, "2026", 1010, 194, 70, copy.accent);
  drawTextChip(ctx, 704, 875, 282, 72, copy.accent);
  text(ctx, clean(input.profile.name || "ANON BUILDER").toUpperCase(), 88, 927, 68, "Bebas Neue", "left", colors.cream, 600);
  text(ctx, clean(input.profile.stack || "BUILDER").toUpperCase(), 845, 923, 42, "Bebas Neue", "center", colors.surface, 250);
  text(ctx, input.builderClass, 88, 977, 25, "JetBrains Mono", "left", copy.accent, 600);
  text(ctx, modeCopy[input.mode].line, 986, 982, 20, "JetBrains Mono", "right", colors.cream, 360);
  text(ctx, "GOA / INDIA", 88, 1042, 22, "JetBrains Mono", "left", colors.cream);
  text(ctx, "28-31 OCT", 505, 1042, 22, "JetBrains Mono", "center", colors.cream);
  text(ctx, "#FrameInGoa", 990, 1042, 22, "JetBrains Mono", "right", copy.accent);
  text(ctx, input.seed, 865, 55, 19, "JetBrains Mono", "right", colors.cream);
  drawRegistration(ctx, 45, 45, copy.accent);
  drawRegistration(ctx, 1005, 1005, copy.accent);
  drawModeLabel(ctx, input);
}

function drawPfp(ctx: Ctx, input: RenderFrameInput, variant: number, rand: () => number): void {
  const copy = modeCopy[input.mode];
  const inset = 155 + variant * 12;
  ctx.save();
  ctx.globalAlpha = 0.42;
  text(ctx, "FRAME", 70, 160, 128, "Bebas Neue", "left", colors.cream);
  text(ctx, "YOUR", 70, 280, 128, "Bebas Neue", "left", copy.accent);
  text(ctx, "GOA", 940, 780, 152, "Bebas Neue", "right", colors.cream);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, 520, 360, 0, Math.PI * 2);
  ctx.clip();
  drawImageCover(ctx, input.photo, 170, 150, 740, 740);
  colorGrade(ctx, { x: 170, y: 150, w: 740, h: 740 }, input.mode);
  ctx.restore();
  ctx.lineWidth = 26;
  ctx.strokeStyle = colors.cream;
  ctx.strokeRect(inset - 40, inset - 55, 770, 770);
  ctx.lineWidth = 16;
  ctx.strokeStyle = copy.accent;
  ctx.beginPath();
  ctx.arc(540, 520, 394, -0.2 + rand(), Math.PI * 1.65 + rand());
  ctx.stroke();
  drawTextChip(ctx, 120, 835, 840, 150, colors.surface);
  ctx.fillStyle = copy.accent;
  ctx.fillRect(120, 822, 300 + rand() * 180, 28);
  text(ctx, clean(input.profile.name || "ANON BUILDER").toUpperCase(), 150, 895, 58, "Bebas Neue", "left", colors.cream, 520);
  text(ctx, clean(input.profile.stack || "BUILDER").toUpperCase(), 930, 892, 34, "Bebas Neue", "right", copy.accent, 300);
  text(ctx, input.builderClass, 150, 935, 21, "JetBrains Mono", "left", copy.accent, 450);
  text(ctx, input.seed, 930, 935, 20, "JetBrains Mono", "right", colors.cream, 300);
  text(ctx, "#FrameInGoa", 540, 972, 28, "JetBrains Mono", "center", colors.cream);
  text(ctx, "HH GOA 2026", 540, 88, 28, "JetBrains Mono", "center", colors.cream);
  drawModeBadge(ctx, input, 760, 86);
}

function drawSun(ctx: Ctx, variant: number, rand: () => number): void {
  ctx.fillStyle = colors.yellow;
  ctx.beginPath();
  ctx.arc(variant === 2 ? 800 : 250, variant === 1 ? 270 : 220, 245, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = colors.cream;
  ctx.lineWidth = 10;
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2 + rand() * 0.06;
    line(ctx, 540, 540, 540 + Math.cos(a) * 760, 540 + Math.sin(a) * 760);
  }
}

function drawNight(ctx: Ctx, variant: number, rand: () => number): void {
  ctx.fillStyle = colors.black;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = colors.magenta;
  ctx.lineWidth = 10;
  for (let y = 80; y < 1040; y += 54) {
    line(ctx, 40, y + rand() * 16, 1040, y + (variant - 1) * 28);
  }
  ctx.fillStyle = colors.yellow;
  for (let i = 0; i < 18; i += 1) ctx.fillRect(70 + i * 56, 720 + Math.sin(i) * 50, 22, 110);
}

function drawCarnival(ctx: Ctx, variant: number, rand: () => number): void {
  const blocks = [colors.yellow, colors.magenta, colors.green, colors.cream];
  for (let i = 0; i < 18; i += 1) {
    ctx.fillStyle = blocks[i % blocks.length];
    ctx.save();
    ctx.translate(rand() * 1080, rand() * 1080);
    ctx.rotate((rand() - 0.5) * 0.7);
    ctx.fillRect(-80, -25, 260 + variant * 45, 60 + rand() * 80);
    ctx.restore();
  }
}

function drawMonsoon(ctx: Ctx, variant: number, rand: () => number): void {
  ctx.fillStyle = colors.green;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#9FD4C1";
  ctx.lineWidth = 5;
  for (let i = 0; i < 24; i += 1) {
    ctx.beginPath();
    const y = 70 + i * 42;
    ctx.moveTo(-40, y);
    for (let x = 0; x <= 1160; x += 90) ctx.quadraticCurveTo(x + 30, y + Math.sin(i + x) * (25 + variant * 6), x + 90, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(228,227,216,.16)";
  for (let i = 0; i < 95; i += 1) ctx.fillRect(rand() * 1080, rand() * 1080, 4, 42);
}

function drawHeritage(ctx: Ctx, variant: number, rand: () => number): void {
  ctx.fillStyle = colors.cream;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = colors.green;
  ctx.lineWidth = 12;
  for (let x = -80; x < 1160; x += 170) {
    ctx.beginPath();
    ctx.moveTo(x, 900);
    ctx.lineTo(x, 350);
    ctx.quadraticCurveTo(x + 80, 210 - variant * 25, x + 160, 350);
    ctx.lineTo(x + 160, 900);
    ctx.stroke();
  }
  ctx.fillStyle = colors.magenta;
  for (let i = 0; i < 12; i += 1) ctx.fillRect(70 + i * 86, 85 + (i % 2) * 38, 42, 42 + rand() * 20);
}

function drawCoast(ctx: Ctx, variant: number, rand: () => number): void {
  ctx.fillStyle = "#174B39";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = colors.yellow;
  ctx.beginPath();
  ctx.arc(830, 230, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = colors.cream;
  ctx.lineWidth = 14;
  for (let i = 0; i < 10; i += 1) {
    ctx.beginPath();
    const y = 620 + i * 42;
    ctx.moveTo(-50, y);
    for (let x = 0; x < 1150; x += 110) ctx.quadraticCurveTo(x + 45, y - 35 - variant * 5 + rand() * 10, x + 110, y);
    ctx.stroke();
  }
}

function drawImageCover(ctx: Ctx, image: ImageBitmap, x: number, y: number, w: number, h: number): void {
  const sourceRatio = image.width / image.height;
  const targetRatio = w / h;
  let sw = image.width;
  let sh = image.height;
  let sx = 0;
  let sy = 0;
  if (sourceRatio > targetRatio) {
    sw = image.height * targetRatio;
    sx = (image.width - sw) / 2;
  } else {
    sh = image.width / targetRatio;
    sy = Math.max(0, (image.height - sh) * 0.38);
  }
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

function colorGrade(ctx: Ctx, box: { x: number; y: number; w: number; h: number }, mode: string): void {
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = mode === "night" ? "rgba(179,0,84,.18)" : mode === "sun" ? "rgba(246,230,0,.12)" : "rgba(11,104,57,.10)";
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.restore();
}

function drawModeLabel(ctx: Ctx, input: RenderFrameInput): void {
  drawModeBadge(ctx, input, 860, 82);
}

function drawModeBadge(ctx: Ctx, input: RenderFrameInput, x: number, y: number): void {
  const copy = modeCopy[input.mode];
  ctx.fillStyle = copy.accent;
  ctx.fillRect(x, y, 196, 58);
  text(ctx, copy.label, x + 98, y + 37, 16, "JetBrains Mono", "center", colors.surface, 172);
}

function drawHalftone(ctx: Ctx, x: number, y: number, w: number, fill: string): void {
  ctx.fillStyle = fill;
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      ctx.beginPath();
      ctx.arc(x + col * (w / 8), y + row * (w / 8), 2 + row * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawRegistration(ctx: Ctx, x: number, y: number, fill: string): void {
  ctx.strokeStyle = fill;
  ctx.lineWidth = 5;
  line(ctx, x - 22, y, x + 22, y);
  line(ctx, x, y - 22, x, y + 22);
  ctx.strokeRect(x - 28, y - 28, 56, 56);
}

function drawGrain(ctx: Ctx, rand: () => number): void {
  const data = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < data.data.length; i += 16) {
    const n = (rand() - 0.5) * 16;
    data.data[i] = Math.max(0, Math.min(255, data.data[i] + n));
    data.data[i + 1] = Math.max(0, Math.min(255, data.data[i + 1] + n));
    data.data[i + 2] = Math.max(0, Math.min(255, data.data[i + 2] + n));
  }
  ctx.putImageData(data, 0, 0);
}

function text(ctx: Ctx, value: string, x: number, y: number, px: number, family: string, align: CanvasTextAlign, fill = colors.surface, maxWidth = 900): void {
  ctx.fillStyle = fill;
  ctx.font = `700 ${px}px "${family}"`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  if (fill === colors.cream || fill === colors.yellow) {
    ctx.save();
    ctx.strokeStyle = "rgba(19,20,14,.68)";
    ctx.lineWidth = Math.max(4, px * 0.08);
    ctx.strokeText(value, x, y, maxWidth);
    ctx.restore();
  }
  ctx.fillText(value, x, y, maxWidth);
}

function drawTextChip(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string): void {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.38)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 10;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function verticalText(ctx: Ctx, value: string, x: number, y: number, px: number, fill: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 2);
  text(ctx, value, 0, 0, px, "Bebas Neue", "left", fill);
  ctx.restore();
}

function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function clean(value: string): string {
  return value.replace(/[^\w\s.+#-]/g, "").slice(0, 28);
}
