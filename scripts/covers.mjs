import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { catalog } from "../src/core.ts";
import sharp from "sharp";

// Each plugin has one sticker master. Compose each format independently to keep
// the illustration and Chinese title inside the safe area, even on tall covers.
const items = [{ id: "main", name: "玩点啥", bg: "#ffbfd9" }, ...catalog];
const root = "dist/covers";
await mkdir("public/covers", { recursive: true });
const browser = await chromium.launch({
  channel:
    process.env.BROWSER_CHANNEL ||
    (process.platform === "win32" ? "msedge" : undefined),
});
try {
  const page = await browser.newPage();
  for (const { id, name, bg } of items) {
    const title =
      { genshin: "原神抽卡模拟", dailywife: "今日老婆" }[id] || name;
    const sticker = await readFile("artwork/" + id + ".webp", "base64");
    const files = await page.evaluate(
      async ({ sticker, title, bg }) => {
        const image = new Image();
        image.src = "data:image/webp;base64," + sticker;
        await image.decode();
        const render = (w, h, type) => {
          const el = document.createElement("canvas");
          el.width = w;
          el.height = h;
          const c = el.getContext("2d");
          const index = type === "index",
            icon = type === "icon",
            tall = type === "vert";
          const unit = Math.min(w, h),
            x = w / 2,
            y = h * (index ? 0.48 : icon ? 0.5 : tall ? 0.444 : 0.425);
          const size =
            unit * (icon ? 0.82 : index ? 0.766 : tall ? 0.76 : 0.565);
          const ink = "#69384e";
          const fill = (color) => {
            c.fillStyle = color;
            c.fill();
          };
          const dot = (x, y, r, color) => {
            c.beginPath();
            c.arc(x, y, r, 0, Math.PI * 2);
            fill(color);
          };
          const star = (x, y, r, col) => {
            c.save();
            c.translate(x, y);
            c.beginPath();
            c.moveTo(0, -r);
            for (let i = 0; i < 4; i++) {
              c.quadraticCurveTo(0, 0, r, 0);
              c.rotate(Math.PI / 2);
            }
            c.closePath();
            c.strokeStyle = "#fff";
            c.lineWidth = r * 0.22;
            c.stroke();
            fill(col);
            c.restore();
          };
          const gradient = c.createLinearGradient(0, 0, w * 0.33, h);
          gradient.addColorStop(0, "#fffcf1");
          gradient.addColorStop(0.47, bg);
          gradient.addColorStop(1, bg);
          c.fillStyle = gradient;
          c.fillRect(0, 0, w, h);
          const step = unit * 0.073;
          for (let i = -1; i * step < h; i++)
            for (let j = 0; j * step < w + step; j++)
              dot(
                (j + (i % 2) * 0.5) * step,
                i * step,
                unit * 0.005,
                "#ffffff91",
              );
          c.save();
          c.translate(x, y);
          const glow = c.createRadialGradient(0, 0, 0, 0, 0, unit * 0.6);
          glow.addColorStop(0, "#fffef8e0");
          glow.addColorStop(1, "#ffffff00");
          c.fillStyle = glow;
          c.fillRect(-w, -h, w * 2, h * 2);
          c.restore();
          for (const side of [-1, 1]) {
            c.save();
            c.translate(x, 0);
            c.scale(side, 1);
            for (let i = 0; i < 4; i++)
              dot(
                w * 0.5 - i * unit * 0.165,
                h + unit * (0.02 + i * 0.043 + (side > 0 ? 0.055 : 0)),
                unit * (i === 0 ? 0.26 : 0.223),
                "#ffffff70",
              );
            c.restore();
          }
          // Floating paper petals around the sticker.
          for (const [a, b, r] of [
            [-0.46, -0.27, 0.036],
            [0.49, 0.21, 0.041],
            [0.28, -0.4, 0.022],
            [-0.4, 0.28, 0.022],
            [-0.19, 0.44, 0.024],
            [-0.8, -0.12, 0.033],
            [0.81, 0.11, 0.04],
          ]) {
            c.save();
            c.translate(x + a * unit, y + b * unit);
            c.rotate(a * 3.8 + b);
            c.beginPath();
            c.ellipse(0, 0, r * unit, r * unit * 0.5, 0, 0, Math.PI * 2);
            fill("#fffdfa");
            c.restore();
          }
          star(x - unit * 0.41, y + unit * 0.085, unit * 0.047, "#ffb832");
          star(x + unit * 0.39, y - unit * 0.15, unit * 0.055, "#ffcb41");
          star(x + unit * 0.43, y - unit * 0.205, unit * 0.026, "#fff");
          if (index) {
            star(x - unit * 0.67, y - unit * 0.195, unit * 0.04, "#fff");
            star(x + unit * 0.69, y + unit * 0.24, unit * 0.045, "#fff");
          }
          c.save();
          c.translate(x, y + size * 0.49);
          c.scale(1, 0.095);
          dot(0, 0, size * 0.33, "#8e4f751f");
          c.restore();
          const stamp = document.createElement("canvas");
          stamp.width = stamp.height = Math.ceil(size * 1.16);
          const s = stamp.getContext("2d"),
            off = (stamp.width - size) / 2;
          for (let i = 0; i < 32; i++) {
            const a = (i * Math.PI) / 16;
            s.drawImage(
              image,
              off + size * 0.027 * Math.cos(a),
              off + size * 0.027 * Math.sin(a),
              size,
              size,
            );
          }
          s.globalCompositeOperation = "source-in";
          s.fillStyle = "#fffefa";
          s.fillRect(0, 0, stamp.width, stamp.height);
          s.globalCompositeOperation = "source-over";
          s.drawImage(image, off, off, size, size);
          c.save();
          c.shadowColor = "#66243d42";
          c.shadowBlur = size * 0.02;
          c.shadowOffsetY = size * 0.022;
          c.drawImage(stamp, x - stamp.width / 2, y - stamp.height / 2);
          c.restore();
          if (!index && !icon) {
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.lineJoin = "round";
            const labelY = h * (tall ? 0.16 : 0.077);
            c.font = "900 " + Math.round(unit * 0.038) + "px Arial";
            c.fillStyle = ink;
            c.fillText("P L A Y P O C K E T", x, labelY);
            for (const dir of [-1, 1])
              star(x + dir * unit * 0.25, labelY, unit * 0.021, "#ff829d");
            c.save();
            c.translate(x, h * (tall ? 0.762 : 0.849));
            c.rotate(-0.041);
            const font = (n) =>
              "900 " +
              n +
              'px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
            c.font = font(100);
            const f = Math.floor(
              Math.min(
                unit * (tall ? 0.187 : 0.157),
                (w * 0.814 * 100) / c.measureText(title).width,
              ),
            );
            c.font = font(f);
            c.fillStyle = ink;
            for (const [col, b, d] of [
              ["#e8879f", 0.2, 0.045],
              ["#fffaf1", 0.2, 0],
              [ink, 0.032, 0],
            ]) {
              c.lineWidth = f * b;
              c.strokeStyle = col;
              c.strokeText(title, 0, d * f);
            }
            c.fillText(title, 0, 0);
            c.restore();
          }
          return el.toDataURL().split(",")[1];
        };
        return {
          index: render(640, 320, "index"),
          cover: render(1200, 900, "cover"),
          icon: render(500, 500, "icon"),
          vert: render(1080, 1920, "vert"),
        };
      },
      { sticker, title, bg },
    );
    const dir = root + "/" + id;
    await mkdir(dir, { recursive: true });
    const source = (k) => sharp(Buffer.from(files[k], "base64"));
    const preview = await source("index").webp({ quality: 86 }).toBuffer();
    await Promise.all([
      writeFile(dir + "/index.webp", preview),
      writeFile("public/covers/" + id + ".webp", preview),
      source("cover")
        .jpeg({ quality: 93, chromaSubsampling: "4:4:4" })
        .toFile(dir + "/cover.jpg"),
      source("icon")
        .jpeg({ quality: 93, chromaSubsampling: "4:4:4" })
        .toFile(dir + "/icon.jpg"),
      source("vert")
        .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
        .toFile(dir + "/vert.jpg"),
      ...(id === "main"
        ? [writeFile(dir + "/icon.png", Buffer.from(files.icon, "base64"))]
        : []),
    ]);
  }
  await writeFile(
    root + "/catalog.json",
    JSON.stringify(
      items.map(({ id, name }) => ({
        id,
        name,
        release: { wife: "guess", dailywife: "wife" }[id] || id,
      })),
      null,
      2,
    ),
  );
  console.log(items.length + " cover sets written to " + root);
} finally {
  await browser.close();
}
