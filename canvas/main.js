import { pick, shuffle, dateKey } from "../src/core";
import { catalogue, media, id as bundle, title } from "pocket:config";
import { game } from "pocket:game";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const host = typeof dy !== "undefined" ? dy : null;
let signal;
if (!__BILI__ && typeof dy !== "undefined") {
  const ready = dy.deferFeedReady();
  signal = () => ready();
}
const main = bundle === "main";
const ink = "#302a46",
  pink = "#d83970",
  muted = "#736981",
  accent = "#e8537d";
const w = 360;
let scale = 1,
  h = 800,
  top = 0,
  bottom = 0,
  visible = true,
  scene = "feed";
let y = 0,
  offset = 0,
  limit = 0,
  buttons = [],
  dirty = false,
  sent = false,
  timer;
let id = bundle,
  s = {},
  page = 0,
  favs = false,
  group = 0;
const saved = {};
let status = "",
  canSave = !host,
  savePending = false,
  saving = false;
const storageKey = "pp-v2-" + bundle;
const local = __BILI__ ? window.localStorage : null;
if (host) {
  host
    .loadArchive()
    .then((r) => {
      if (!r?.ok) throw Error("未能读取存档");
      if (r.exist) Object.assign(saved, JSON.parse(r.archive));
      canSave = true;
      request();
    })
    .catch(() => {
      status = "本次进度仅在当前页面有效";
      request();
    });
} else if (local) {
  try {
    Object.assign(saved, JSON.parse(local.getItem(storageKey) || "{}"));
  } catch {
    status = "本次进度仅在当前页面有效";
  }
}
function save() {
  if (!canSave) return;
  if (local) {
    try {
      local.setItem(storageKey, JSON.stringify(saved));
    } catch {
      status = "存档空间不足";
    }
  }
  if (!host) return;
  savePending = true;
  if (!saving) flush();
}
async function flush() {
  saving = true;
  savePending = false;
  try {
    const r = await host.saveArchive(JSON.stringify(saved));
    if (!r?.ok) throw Error("save");
    status = "";
  } catch {
    status = "存档稍后重试";
    savePending = true;
  }
  setTimeout(
    () => {
      saving = false;
      if (savePending && visible) flush();
    },
    status ? 15000 : 3200,
  );
}
function request() {
  if (!visible || dirty) return;
  dirty = true;
  requestAnimationFrame(() => {
    dirty = false;
    if (visible) draw();
  });
}
const images = new Map();
function loadImage(key) {
  let data = images.get(key);
  if (!data) {
    const img = new Image();
    img.onload = request;
    img.onerror = () => {
      status = "图片读取失败";
      request();
    };
    img.src = key;
    data = img;
    images.set(key, img);
    if (images.size > 36) images.delete(images.keys().next().value);
  }
  return data;
}
function box(x, t, width, height, fill, r = 14) {
  const a = Math.min(width / 2, height / 2, r);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x + a, t);
  ctx.arcTo(x + width, t, x + width, t + height, a);
  ctx.arcTo(x + width, t + height, x, t + height, a);
  ctx.arcTo(x, t + height, x, t, a);
  ctx.arcTo(x, t, x + width, t, a);
  ctx.closePath();
  ctx.fill();
}
function text(
  str,
  x,
  t,
  size = 15,
  color = ink,
  bold = false,
  align = "center",
  max = 330,
) {
  ctx.font = (bold ? "bold " : "") + size + "px sans-serif";
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(String(str), x, t, max);
}
function wrap(value, size = 15, width = 315) {
  ctx.font = size + "px sans-serif";
  const lines = [];
  for (const part of String(value).split("\n")) {
    let line = "";
    for (const c of part) {
      if (line && ctx.measureText(line + c).width > width) {
        lines.push(line);
        line = "";
      }
      line += c;
    }
    lines.push(line);
  }
  return lines;
}
function line(t, size = 15, color = ink, bold = false) {
  for (const l of wrap(t, size)) {
    text(l, w / 2, y + size * 0.8, size, color, bold);
    y += size + 7;
  }
  y += 5;
}
function note(t) {
  line(t, 13, muted);
}
function area(x, t, width, height, fn, label) {
  if (fn) buttons.push({ x, t, width, height, fn, label: String(label) });
}
function button(x, t, width, height, label, fn, kind = 0) {
  const bg = [
    "#fff",
    accent,
    "#ffdae4",
    "#e0f5eb",
    "#ebe4ff",
    "#fff0c7",
    "#e1edf9",
    "#edeaf1",
  ][kind];
  box(x, t + 2, width, height, "#eadde6", 12);
  box(x, t, width, height, bg, 12);
  const words = wrap(label, 14, width - 9);
  const size = words.length > 2 ? 12 : 14;
  const lines = words.length > 2 ? [String(label)] : words;
  lines.forEach((l, i) =>
    text(
      l,
      x + width / 2,
      t + height / 2 + (i - (lines.length - 1) / 2) * 16,
      size,
      !fn ? muted : kind === 1 ? "white" : kind === 2 ? pink : ink,
      true,
      "center",
      width - 8,
    ),
  );
  area(x, t, width, height, fn, label);
}
function grid(rows, cols = rows.length, height = 41) {
  if (!rows.length) return;
  const width = (332 - (cols - 1) * 7) / cols;
  rows.forEach(([label, fn, style], i) =>
    button(
      14 + (i % cols) * (width + 7),
      y + Math.floor(i / cols) * (height + 7),
      width,
      height,
      label,
      fn,
      style,
    ),
  );
  y += Math.ceil(rows.length / cols) * (height + 7);
}
function art(key, x, t, width, height, mode = "contain") {
  const entry = media[key] || key;
  const pic = loadImage(entry.path || entry);
  if (!pic.width || !pic.height) return;
  let sx = 0,
    sy = 0,
    sw = pic.naturalWidth || pic.width,
    sh = pic.naturalHeight || pic.height;
  if (entry.frames) {
    const frame = Math.floor(Date.now() / entry.period) % entry.frames;
    sw /= entry.columns;
    sh /= Math.ceil(entry.frames / entry.columns);
    sx = (frame % entry.columns) * sw;
    sy = Math.floor(frame / entry.columns) * sh;
    animate(entry.period);
  }
  const ratio = (mode === "cover" ? Math.max : Math.min)(
    width / sw,
    height / sh,
  );
  // The host lacks path clipping. Crop the source rectangle before drawing.
  if (mode === "cover") {
    const cw = Math.min(sw, width / ratio),
      ch = Math.min(sh, height / ratio);
    sx += (sw - cw) / 2;
    sy += (sh - ch) / 2;
    sw = cw;
    sh = ch;
  }
  const left = x + (width - sw * ratio) / 2;
  const top = t + (height - sh * ratio) / 2;
  ctx.drawImage(pic, sx, sy, sw, sh, left, top, sw * ratio, sh * ratio);
  return { left, top, width: sw * ratio };
}
function photo(path, height = 210) {
  box(14, y, 332, height, "white");
  const bounds = art(path, 20, y + 6, 320, height - 12);
  y += height + 8;
  return bounds;
}
let pace;
function animate(ms = 65) {
  pace = Math.min(pace, ms);
}
function enter(next) {
  id = next;
  s = {};
  offset = 0;
  stop();
  request();
}
let audio;
function stop() {
  if (audio) {
    audio.pause?.();
    audio.stop?.();
    audio.destroy?.();
    audio = null;
  }
}
function sound(index, loop = false) {
  stop();
  const path = "audio/" + index + ".mp3";
  try {
    audio = host ? host.createInnerAudioContext() : new Audio();
    audio.loop = loop;
    audio.src = path;
    const track = audio;
    track.play()?.catch?.((e) => {
      if (track === audio && e.name !== "AbortError") {
        status = "设备未启用音频";
        request();
      }
    });
  } catch {
    status = "音频不可用";
  }
}
function home() {
  const a = catalogue.filter(
    (x) =>
      (!favs || saved.likes?.includes(x.id)) && (!group || x.group === group),
  );
  const short = h - top - bottom < 550,
    hero = short ? 68 : 110;
  box(14, y, 332, hero, "#f9cdda", 17);
  ctx.save();
  if (__BILI__) ctx.clip();
  art("spring.jpg", 14, y, 332, hero, "cover");
  box(14, y, 332, hero, "rgba(49,29,69,.37)", 16);
  ctx.restore();
  text("玩点啥", 32, y + hero * 0.34, short ? 21 : 27, "white", true, "left");
  text(
    "PLAYPOCKET  /  " + catalogue.length + " 款",
    32,
    y + hero * 0.72,
    12,
    "white",
    true,
    "left",
  );
  button(
    230,
    y + (hero - 38) / 2,
    102,
    38,
    "随机玩一局",
    () => enter(pick(a.length ? a : catalogue).id),
    1,
  );
  y += hero + 10;
  if (!group && !favs && catalogue.some((x) => x.id === "mcfish")) {
    const ht = short ? 58 : 85;
    box(14, y, 332, ht, "white");
    ctx.save();
    if (__BILI__) ctx.clip();
    art("icons/mcfish.png", 14, y, 118, ht, "cover");
    ctx.restore();
    text("像素钓鱼", 143, y + ht * 0.37, 17, ink, true, "left");
    text("站长推荐", 143, y + ht * 0.7, 12, pink, true, "left");
    button(250, y + (ht - 37) / 2, 84, 37, "开始玩", () => enter("mcfish"), 1);
    area(14, y, 330, ht, () => enter("mcfish"), "像素钓鱼");
    y += ht + 10;
  }
  grid(
    ["全部", "游戏", "知识", "测试", "生活", "创作"].map((t, i) => [
      t,
      () => {
        group = i;
        favs = false;
        page = 0;
        offset = 0;
      },
      group === i && !favs ? 2 : 0,
    ]),
    6,
    36,
  );
  const rows = Math.max(
    1,
    Math.min(4, Math.floor((h - bottom - y - offset - 57) / (short ? 59 : 82))),
  );
  const count = rows * 3,
    pages = Math.max(1, Math.ceil(a.length / count));
  page = Math.min(page, pages - 1);
  const start = y,
    step = short ? 59 : 82;
  a.slice(page * count, page * count + count).forEach((item, i) => {
    const x = 14 + (i % 3) * 113,
      t = start + Math.floor(i / 3) * step;
    box(x, t, 106, step - 7, item.bg, 14);
    art("icons/" + item.id + ".png", x + 4, t + 1, 98, step * 0.59);
    text(item.name, x + 53, t + step * 0.7, 14, ink, true, "center", 100);
    area(x, t, 106, step - 7, () => enter(item.id), item.name);
  });
  y += Math.ceil(Math.min(count, a.length) / 3) * step;
  if (!a.length) note("在玩法右上角点收藏，留住喜欢的游戏。");
  if (pages > 1)
    grid([
      ["上一页", () => (page = (page + pages - 1) % pages)],
      [page + 1 + " / " + pages, null],
      ["下一页", () => (page = (page + 1) % pages), 2],
    ]);
}
function draw() {
  clearTimeout(timer);
  pace = Infinity;
  {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = left > 1 ? "#f5eef5" : "#fff5f7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.setTransform(scale, 0, 0, scale, (left * scale) / cssScale, 0);
  ctx.fillStyle = "#fff5f7";
  ctx.fillRect(0, 0, w, h);
  const start = top + 48,
    end = h - bottom - 6;
  buttons = [];
  y = start + 5 - offset;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, start, w, end - start);
  if (__BILI__) ctx.clip();
  if (id === "main") home();
  else
    game({
      id,
      s,
      saved,
      grid,
      photo,
      art,
      text,
      box,
      area,
      line,
      note,
      media,
      ctx,
      enter,
      sound,
      stop,
      animate,
      request,
      save,
      loadImage,
      h: h - top - bottom,
      active() {
        return visible && this.s === s;
      },
      get y() {
        return y;
      },
      set y(n) {
        y = n;
      },
      up() {
        offset = 0;
      },
    });
  ctx.restore();
  if (!__BILI__) {
    ctx.fillStyle = "#fff5f7";
    ctx.fillRect(0, 0, w + 1, start);
    ctx.fillRect(0, end, w + 1, h - end);
  }
  const length = y + offset - end;
  limit = length > 0 ? Math.ceil(length + (main ? 48 : 0)) : 0;
  if (offset > limit) {
    offset = limit;
    request();
  }
  buttons = buttons.filter(
    (b) =>
      b.t >= start - 2 && b.t + b.height <= end - (limit && main ? 42 : 0) + 2,
  );
  if (limit && main) {
    box(0, end - 43, w, 54, "#fff5f7", 0);
    button(
      14,
      end - 42,
      160,
      36,
      "上移 ↑",
      offset
        ? () => (offset = Math.max(0, offset - Math.max(65, h * 0.36)))
        : null,
    );
    button(
      186,
      end - 42,
      160,
      36,
      "下移 ↓",
      offset < limit
        ? () => (offset = Math.min(limit, offset + Math.max(65, h * 0.36)))
        : null,
      2,
    );
  }
  box(0, top, w, 47, "white", 0);
  if (id === "main") {
    text("✿  PlayPocket", 17, top + 23, 19, pink, true, "left");
    button(
      258,
      top + 4,
      87,
      36,
      favs ? "全部玩法" : "我的收藏",
      () => {
        favs = !favs;
        group = 0;
        page = 0;
        offset = 0;
      },
      2,
    );
  } else if (main) {
    button(13, top + 4, 67, 36, "‹ 返回", () => enter("main"));
    text(
      catalogue.find((x) => x.id === id)?.name || title,
      180,
      top + 24,
      18,
      ink,
      true,
    );
    const liked = saved.likes?.includes(id);
    button(
      278,
      top + 4,
      68,
      36,
      liked ? "已收藏" : "收藏",
      () => {
        saved.likes = liked
          ? saved.likes.filter((x) => x !== id)
          : [...(saved.likes || []), id];
        save();
      },
      2,
    );
  } else {
    text("✿  " + title, 16, top + 24, 20, pink, true, "left");
    if (limit) {
      const delta = Math.max(52, (end - start) * 0.48);
      button(
        219,
        top + 4,
        60,
        36,
        "上移",
        offset ? () => (offset = Math.max(0, offset - delta)) : null,
      );
      button(
        286,
        top + 4,
        60,
        36,
        "下移",
        offset < limit
          ? () => (offset = Math.min(limit, offset + delta))
          : null,
        2,
      );
    } else text("PlayPocket", 340, top + 23, 14, muted, true, "right");
  }
  if (status) text(status, 180, end - 8, 12, pink);
  if (!sent) {
    sent = true;
    signal?.();
  }
  if (pace !== Infinity) timer = setTimeout(request, pace);
}
let left = 0,
  cssScale = 1;
function resize() {
  const snapshot = host?.getSafeArea?.();
  const bounds = snapshot?.safeArea;
  const width = window.innerWidth,
    height = window.innerHeight;
  if (!width || !height) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * dpr),
    pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  // Keep the right rail of host controls outside the playable region.
  left = Math.max(0, bounds?.left ?? bounds?.x ?? 0);
  let right = Math.min(width, bounds?.right ?? left + (bounds?.width ?? width));
  for (const rect of snapshot?.avoidAreas ?? []) {
    if (
      rect.left > width * 0.67 &&
      rect.top < (bounds?.bottom ?? height) &&
      rect.bottom > (bounds?.top ?? 0)
    )
      right = Math.min(right, rect.left);
  }
  if (right <= left) {
    left = 0;
    right = width;
  }
  // Constrain the stage by both axes. Full-width scaling crops the controls on laptops.
  const availableHeight = Math.max(
    1,
    (bounds?.bottom ?? height) - (bounds?.top ?? 0),
  );
  const preferred = Math.max(
    Math.min(360, availableHeight * 1.12),
    availableHeight * 0.64,
  );
  const stage = Math.min(right - left, 576, preferred);
  left += (right - left - stage) / 2;
  cssScale = stage / w;
  scale = (canvas.width / width) * cssScale;
  h = canvas.height / scale;
  top = Math.max(0, (bounds?.top ?? bounds?.y ?? 0) / cssScale);
  bottom = Math.max(
    0,
    (height -
      (bounds?.bottom ?? (bounds?.y || 0) + (bounds?.height || height))) /
      cssScale,
  );
  if (host && scene === "feed") bottom = Math.max(bottom, 96);
  request();
}
let drag = null;
if (__BILI__) {
  const scrollByPixels = (pixels) => {
    const next = Math.max(0, Math.min(limit, offset + pixels / cssScale));
    if (next === offset) return false;
    offset = next;
    request();
    return true;
  };
  canvas.addEventListener(
    "wheel",
    (ev) => {
      if (
        !ev.ctrlKey &&
        scrollByPixels(
          ev.deltaY *
            (ev.deltaMode === 1
              ? 16
              : ev.deltaMode === 2
                ? window.innerHeight
                : 1),
        )
      )
        ev.preventDefault();
    },
    { passive: false },
  );
  canvas.addEventListener("pointerdown", (ev) => {
    if (!ev.isPrimary || ev.button !== 0) return;
    drag = { id: ev.pointerId, y: ev.clientY, moved: false };
    canvas.setPointerCapture?.(ev.pointerId);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.id || !limit) return;
    const delta = drag.y - ev.clientY;
    if (!drag.moved && Math.abs(delta) < 7) return;
    drag.moved = true;
    drag.y = ev.clientY;
    scrollByPixels(delta);
  });
  canvas.addEventListener("pointercancel", () => {
    drag = null;
  });
  window.visualViewport?.addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined")
    new ResizeObserver(resize).observe(document.documentElement);
}
canvas.addEventListener("pointerup", (ev) => {
  if (__BILI__ && drag) {
    if (ev.pointerId !== drag.id) return;
    const moved = drag.moved;
    drag = null;
    if (moved) return;
  }
  const x = (ev.clientX - left) / cssScale,
    t = ev.clientY / cssScale;
  const b = buttons.find(
    (a) => x >= a.x && x < a.x + a.width && t >= a.t && t < a.t + a.height,
  );
  if (visible && b) {
    b.fn();
    request();
  }
});
window.addEventListener("resize", resize);
if (host) {
  host.onSafeAreaChange(resize);
  host.onLifecycleChange((state) => {
    visible = state.visible;
    scene = state.scene || "feed";
    if (!visible) {
      stop();
      clearTimeout(timer);
    } else {
      resize();
      if (savePending && !saving) flush();
    }
  });
}
resize();
