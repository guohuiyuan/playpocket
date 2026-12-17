type Ctx = CanvasRenderingContext2D;
export const sizes = {
  "竖版 3:4": [720, 960],
  "方形 1:1": [960, 960],
  "壁纸 9:16": [900, 1600],
  "横版 16:9": [1280, 720],
};
export const templates = {
  樱花信笺: ["#ffe4e8", "#6a3554", "#fff6e7"],
  暮色海岸: ["#f6ac97", "#532c42", "#ffebbe"],
  星夜: ["#182448", "#fff6d9", "#61549b"],
  薄荷方格: ["#c5f3dc", "#165342", "#fbfff2"],
  复古票根: ["#f9da83", "#623125", "#f9da83"],
  纯色: ["#bdeee0", "#203236", "#bdeee0"],
};
export const fonts = {
  黑体: "sans-serif",
  宋体: '"Songti SC","SimSun",serif',
  楷体: '"Kaiti SC","KaiTi",cursive',
  等宽: "monospace",
};
export function posterDefaults() {
  return {
    template: "樱花信笺" as keyof typeof templates,
    background: templates.樱花信笺[0],
    ink: templates.樱花信笺[1],
    size: "竖版 3:4" as keyof typeof sizes,
    font: "黑体" as keyof typeof fonts,
    align: "center" as "left" | "center" | "right",
    effect: "原色",
    scale: 100,
    date: true,
  };
}
type Poster = ReturnType<typeof posterDefaults>;
function backdrop(ctx: Ctx, p: Poster) {
  const { width: w, height: h } = ctx.canvas;
  const unit = Math.min(w, h);
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, p.background);
  gradient.addColorStop(1, templates[p.template][2]);
  ctx.fillStyle =
    p.template === "纯色" || p.template === "复古票根"
      ? p.background
      : gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  const dot = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  if (p.template === "樱花信笺") {
    ctx.strokeStyle = "#fffdf2";
    ctx.lineWidth = 3;
    ctx.strokeRect(w * 0.05, h * 0.045, w * 0.9, h * 0.91);
    for (const [x, y, k] of [
      [0.12, 0.09, 0.082],
      [0.23, 0.13, 0.037],
      [0.94, 0.81, 0.095],
      [0.83, 0.87, 0.055],
      [0.94, 0.13, 0.025],
      [0.08, 0.78, 0.032],
    ]) {
      ctx.save();
      ctx.translate(w * x, h * y);
      ctx.scale(unit * k, unit * k);
      ctx.rotate(x * 10);
      ctx.fillStyle = "#f198acaa";
      for (let i = 0; i < 5; i++) {
        ctx.rotate((2 * Math.PI) / 5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-0.62, -0.45, -0.18, -1.1, -0.07, -0.98);
        ctx.lineTo(0, -0.85);
        ctx.lineTo(0.07, -0.98);
        ctx.bezierCurveTo(0.18, -1.1, 0.62, -0.45, 0, 0);
        ctx.fill();
      }
      ctx.fillStyle = "#fff6d0";
      dot(0, 0, 0.17);
      ctx.restore();
    }
  } else if (p.template === "暮色海岸") {
    ctx.fillStyle = "#fff5cf";
    dot(0.74 * w, 0.19 * h, unit * 0.107);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ["#e58878", "#b75a6e", "#713f63", "#483d5e"][i];
      const y = h * (0.74 + i * 0.047);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        0.32 * w,
        y + h * (i % 2 ? 0.13 : -0.13),
        0.64 * w,
        y + h * (i % 2 ? -0.12 : 0.12),
        w,
        y,
      );
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
    }
  } else if (p.template === "星夜") {
    ctx.fillStyle = "#fff6df";
    for (let i = 1; i <= 160; i++) {
      const x = (i * 0.61803399) % 1,
        y = (i * i * 0.75487767) % 1;
      if (y > 0.22 && y < 0.78) continue;
      dot(x * w, y * h, unit * (0.001 + (i % 5) * 0.0006));
    }
    ctx.beginPath();
    ctx.arc(0.78 * w, 0.15 * h, 0.081 * unit, 0.55, Math.PI * 1.55);
    ctx.bezierCurveTo(
      0.78 * w - 0.05 * unit,
      0.15 * h,
      0.78 * w + 0.04 * unit,
      0.15 * h + 0.08 * unit,
      0.78 * w + 0.069 * unit,
      0.15 * h + 0.042 * unit,
    );
    ctx.fill();
  } else if (p.template === "薄荷方格") {
    ctx.strokeStyle = "#2a99642c";
    ctx.lineWidth = 1;
    for (let i = 0; i < Math.max(w, h); i += unit / 18) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }
    ctx.fillStyle = "#fffdf2c0";
    ctx.fillRect(0.06 * w, 0.14 * h, 0.88 * w, 0.72 * h);
    ctx.fillStyle = "#5cb39788";
    ctx.translate(0.5 * w, 0.14 * h);
    ctx.rotate(-0.08);
    ctx.fillRect(-unit * 0.12, -unit * 0.026, unit * 0.24, unit * 0.052);
  } else if (p.template === "复古票根") {
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(0.04 * w, 0.04 * h, 0.92 * w, 0.92 * h);
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(0.04 * w, 0.8 * h);
    ctx.lineTo(0.96 * w, 0.8 * h);
    ctx.stroke();
    ctx.fillStyle = p.ink;
    for (let i = 0; i < 36; i++)
      ctx.fillRect(0.75 * w + i * 0.005 * w, 0.85 * h, 1 + (i % 4), 0.055 * h);
    ctx.font = "bold " + unit * 0.027 + "px monospace";
    ctx.fillText("ADMIT ONE    /    01", 0.09 * w, 0.13 * h);
  }
  ctx.restore();
}
export function drawPoster(c: HTMLCanvasElement, p: Poster, text: string) {
  const [w, h] = sizes[p.size];
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  backdrop(ctx, p);
  const unit = Math.min(w, h);
  const parts = text.split("\n");
  let size = Math.round((unit * 0.095 * p.scale) / 100);
  let lines: string[] = [];
  for (; size >= 10; size--) {
    ctx.font = "bold " + size + "px " + fonts[p.font];
    lines = [];
    for (const part of parts) {
      let line = "";
      for (const ch of part) {
        if (line && ctx.measureText(line + ch).width > w * 0.77) {
          lines.push(line);
          line = "";
        }
        line += ch;
      }
      lines.push(line);
    }
    if (lines.length * size * 1.38 <= h * 0.48) break;
  }
  const x =
    p.align === "center" ? w / 2 : p.align === "left" ? w * 0.115 : w * 0.885;
  ctx.save();
  ctx.textAlign = p.align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = p.ink;
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = Math.max(1.5, size * 0.035);
  ctx.lineJoin = "round";
  if (p.effect === "浮雕") {
    ctx.shadowOffsetX = size * 0.055;
    ctx.shadowOffsetY = size * 0.065;
    ctx.shadowColor = "#2915474d";
  }
  if (p.effect === "光晕") {
    ctx.shadowColor = p.ink;
    ctx.shadowBlur = size * 0.34;
  }
  lines.forEach((s, i) => {
    const y = h * 0.485 + (i - (lines.length - 1) / 2) * size * 1.38;
    if (p.effect === "空心") ctx.strokeText(s, x, y);
    else {
      if (p.effect === "描边") {
        ctx.strokeStyle = "#fffcf6";
        ctx.lineWidth = size * 0.12;
        ctx.strokeText(s, x, y);
      }
      ctx.fillText(s, x, y);
    }
  });
  ctx.restore();
  if (p.date) {
    ctx.fillStyle = p.template === "暮色海岸" ? "#fff6de" : p.ink;
    ctx.font = "bold " + Math.round(unit * 0.03) + "px monospace";
    ctx.textAlign = p.template === "复古票根" ? "left" : "center";
    ctx.fillText(
      new Date().toLocaleDateString("zh-CN"),
      ctx.textAlign === "left" ? w * 0.09 : w / 2,
      h * 0.9,
    );
  }
}
export const filters = [
  "原图",
  "黑白",
  "反色",
  "马赛克",
  "复古",
  "暖阳",
  "冷调",
  "蓝晒",
  "漫画",
  "素描",
  "胶片",
];
export const photoDefaults = () => ({
  rotation: 0,
  mirror: false,
  flip: false,
  filter: "原图",
  light: 100,
  contrast: 100,
  saturation: 100,
  pixel: 18,
  frame: "无边框",
  vignette: 0,
});
type Photo = ReturnType<typeof photoDefaults>;
function tint(ctx: Ctx, p: Photo) {
  const { width: w, height: h } = ctx.canvas;
  const image = ctx.getImageData(0, 0, w, h),
    d = image.data;
  const c = p.contrast / 100,
    s = p.saturation / 100,
    bias = (1 - c) * 128 + (p.light - 100) * 1.6;
  const luma = (i: number) =>
    d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
  for (let i = 0; i < d.length; i += 4) {
    const y = luma(i);
    let r = d[i],
      g = d[i + 1],
      b = d[i + 2];
    switch (p.filter) {
      case "黑白":
        r = g = b = y;
        break;
      case "反色":
        r = 255 - r;
        g = 255 - g;
        b = 255 - b;
        break;
      case "复古":
        r = y * 1.05 + 28;
        g = y * 0.93 + 17;
        b = y * 0.74 + 9;
        break;
      case "暖阳":
        r = r * 1.05 + 14;
        g = g * 1.02 + 4;
        b = b * 0.86;
        break;
      case "冷调":
        r = r * 0.86;
        g = g * 0.995 + 4;
        b = b * 1.03 + 20;
        break;
      case "蓝晒":
        r = 11 + y * 0.84;
        g = 43 + y * 0.8;
        b = 87 + y * 0.65;
        break;
      case "素描":
      case "漫画": {
        const dx = (i / 4) % w < w - 1 ? Math.abs(y - luma(i + 4)) : 0;
        const dy = i + 4 * w < d.length ? Math.abs(y - luma(i + 4 * w)) : 0;
        if (p.filter === "素描")
          r = g = b = 255 - (dx + dy) * 3 - (255 - y) * 0.14;
        else if (dx + dy > 46) {
          r = 22;
          g = 28;
          b = 40;
        } else {
          r = Math.round(r / 51) * 51;
          g = Math.round(g / 51) * 51;
          b = Math.round(b / 51) * 51;
        }
        break;
      }
      case "胶片": {
        const grain =
          ((Math.imul((i >> 2) ^ (i << 8), 0x9e3779b1) >>> 24) / 255 - 0.5) *
          22;
        r = r * 0.92 + 20 + grain;
        g = g * 0.88 + 18 + grain;
        b = b * 0.78 + 25 + grain;
        break;
      }
    }
    const base = (r * 0.299 + g * 0.587 + b * 0.114) * (1 - s) * c + bias;
    d[i] = base + r * s * c;
    d[i + 1] = base + g * s * c;
    d[i + 2] = base + b * s * c;
  }
  ctx.putImageData(image, 0, 0);
}
export function drawPhoto(c: HTMLCanvasElement, img: ImageBitmap, p: Photo) {
  const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale)),
    h = Math.max(1, Math.round(img.height * scale));
  c.width = p.rotation % 180 ? h : w;
  c.height = p.rotation % 180 ? w : h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
  ctx.rotate((p.rotation * Math.PI) / 180);
  if (p.filter === "马赛克") {
    const tmp = document.createElement("canvas");
    tmp.width = Math.ceil(w / p.pixel);
    tmp.height = Math.ceil(h / p.pixel);
    tmp.getContext("2d")!.drawImage(img, 0, 0, tmp.width, tmp.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, -w / 2, -h / 2, w, h);
  } else ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  if (
    !["原图", "马赛克"].includes(p.filter) ||
    p.light !== 100 ||
    p.contrast !== 100 ||
    p.saturation !== 100
  )
    tint(ctx, p);
  const W = c.width,
    H = c.height;
  if (p.vignette) {
    ctx.save();
    ctx.scale(W, H);
    const g = ctx.createRadialGradient(0.5, 0.5, 0.18, 0.5, 0.5, 0.72);
    g.addColorStop(0, "transparent");
    g.addColorStop(1, "rgba(14,10,36," + p.vignette / 100 + ")");
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
  }
  if (p.frame !== "无边框") {
    const u = Math.max(1, Math.round(Math.min(W, H) * 0.034));
    ctx.lineWidth = 2 * u;
    ctx.strokeStyle = p.frame === "黑边" ? "#181524" : "#fffaf2";
    ctx.strokeRect(0, 0, W, H);
    if (p.frame === "拍立得") {
      ctx.fillStyle = "#fffaf2";
      ctx.fillRect(0, H - u * 3, W, u * 3);
    }
  }
}
