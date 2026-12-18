import { portraitLevel, sizes } from "../src/portrait";
import { drawFortune, inkPath, paintInk } from "../src/fortune";
import { wives, another, dailyIndex } from "../src/wives";
import { dateKey, shuffle, pick } from "../src/core";
import {
  pool,
  poolPreview,
  drawTen,
  restoredHand,
  paintWish,
  wishReply,
  stripStart,
  stripWidth,
  wishWidth,
  wishHeight,
} from "../src/wish";
import { pack } from "pocket:config";

export function game(u) {
  const {
    id,
    s,
    saved,
    media,
    grid,
    line,
    note,
    photo,
    art,
    area,
    text,
    box,
    h,
    up,
    save,
  } = u;
  const today = dateKey(),
    rows = pack.items;
  const compact = h < 500;
  const size = Math.max(108, Math.min(380, h - 305));
  const pink = "#cb3969";
  const arr = Object.keys(media);
  const page = (n, len) => {
    s.page = ((s.page || 0) + n + len) % len;
    up();
  };
  function cycle(labels, i, action) {
    grid([
      ["‹ 上一组", () => action((i + labels.length - 1) % labels.length)],
      [labels[i], null, 4],
      ["下一组 ›", () => action((i + 1) % labels.length)],
    ]);
  }
  if (id === "guess") return portraits(u);
  if (id === "wife") {
    const draw = () => {
      if (saved.seed == null) {
        saved.seed = Math.floor(Math.random() * 2 ** 32);
        save();
      }
      s.i = dailyIndex(saved.seed, dateKey());
      s.book = false;
    };
    const likes = saved.likes || [];
    if (s.i == null) {
      const span = Math.max(90, Math.min(285, h - 215));
      const y = u.y + Math.max(0, (h - span - 220) / 2);
      const width = Math.min(145, span * 0.64);
      const center = y + span * 0.47;
      const { ctx } = u;
      for (const j of [-1, 1, 0]) {
        ctx.save();
        ctx.translate(
          180 + j * width * 0.56,
          center + Math.abs(j) * span * 0.09,
        );
        ctx.rotate(j * 0.23);
        const height = span * 0.79;
        box(-width / 2, 5 - height / 2, width, height, "#eacddc", 13);
        box(-width / 2, -height / 2, width, height, "white", 13);
        const w = width - 12,
          d = height - 12;
        box(
          -w / 2,
          -d / 2,
          w,
          d,
          j === 0 ? "#e95986" : j < 0 ? "#bab0ed" : "#ffbb8d",
          9,
        );
        if (j) {
          if (__BILI__) ctx.clip();
          art(wives[dailyIndex(j, today)].path, -w / 2, -d / 2, w, d, "cover");
        } else {
          text("✦", 0, -d * 0.32, 16, "#ffdfad");
          text("?", 0, 0, d * 0.42, "white", true);
          text("✦", 0, d * 0.32, 16, "#ffdfad");
        }
        ctx.restore();
      }
      u.y = y + span + 12;
      line("今天会遇见谁？", 22, pink, true);
      note(wives.length + " 位角色 · 每天一次固定相遇");
      grid([["抽今日角色", draw, 1]]);
    } else {
      const role = wives[s.i],
        fav = likes.includes(s.i);
      photo(role.path, Math.max(100, Math.min(470, h - 256)));
      line(role.name, 20, pink, true);
      note(role.work);
      grid([
        ["回到今日", draw],
        [
          "随机换一位",
          () => {
            s.book = false;
            s.i = another(s.i);
          },
          1,
        ],
        [
          fav ? "取消收藏" : "收藏角色",
          () => {
            saved.likes = fav
              ? likes.filter((i) => i !== s.i)
              : [s.i, ...likes];
            if (!saved.likes.length) s.book = false;
            save();
          },
          2,
        ],
      ]);
      if (s.book)
        grid([
          [
            "上一位",
            () =>
              (s.i =
                likes[(likes.indexOf(s.i) + likes.length - 1) % likes.length]),
          ],
          ["退出收藏", () => (s.book = false)],
          [
            "下一位",
            () => (s.i = likes[(likes.indexOf(s.i) + 1) % likes.length]),
          ],
        ]);
      else if (likes.length)
        grid([
          [
            "收藏册 · " + likes.length,
            () => {
              s.book = true;
              s.i = likes[0];
            },
          ],
        ]);
    }
    return;
  }
  if (id === "pig") {
    s.index ??= 0;
    s.filter ??= 0;
    const labels = ["全部表情", "已收藏", "动图"];
    const matches = rows.filter((x) =>
      s.filter === 1
        ? saved.favs?.includes(x.id)
        : s.filter === 2
          ? x.filename.endsWith(".gif")
          : true,
    );
    cycle(labels, s.filter, (i) => {
      s.filter = i;
      s.index = 0;
    });
    const n = matches.length;
    if (!n) {
      note("还没有收藏，先到全部表情挑几张吧。");
      return;
    }
    s.index %= n;
    const cur = matches[s.index];
    const fav = saved.favs?.includes(cur.id);
    if (!compact) line(cur.title || "猪猪表情", 18, pink, true);
    photo("Pig/assets/" + cur.filename, size);
    if (!compact) note("#" + cur.id + "  ·  " + (s.index + 1) + " / " + n);
    grid([
      ["上一张", () => (s.index = (s.index + n - 1) % n)],
      [
        "随机换",
        () =>
          (s.index = (s.index + 1 + Math.floor(Math.random() * (n - 1))) % n),
        1,
      ],
      ["下一张", () => (s.index = (s.index + 1) % n)],
    ]);
    grid([
      [
        fav ? "取消收藏" : "收藏这张",
        () => {
          saved.favs = fav
            ? saved.favs.filter((x) => x !== cur.id)
            : [...(saved.favs || []), cur.id];
          save();
        },
        2,
      ],
      ["跳过 10 张", () => (s.index = (s.index + 10) % n)],
    ]);
  } else if (id === "today") {
    const themes = pack.themes;
    const i = s.theme ?? saved.theme ?? 0;
    const names = arr.filter((k) => k.startsWith(themes[i] + "#"));
    const key = Number(today.replaceAll("-", ""));
    const original = key % rows.length;
    const index = s.which ?? original;
    const card = rows[index];
    const ink = u.loadImage(inkPath(index));
    cycle(
      themes.map((t) => t.slice(8, -4)),
      i,
      (k) => {
        s.theme = saved.theme = k;
        s.picture = undefined;
        save();
      },
    );
    const frame = photo(
      names[s.picture ?? key % names.length],
      Math.max(120, Math.min(332, h - (compact ? 230 : 278))),
    );
    if (frame) {
      if (ink.width && ink.height)
        paintInk(u.ctx, ink, frame.left, frame.top, frame.width);
      else if (ink.complete)
        drawFortune(u.ctx, card, frame.left, frame.top, frame.width);
    }
    if (compact) line(card.title + " · " + card.content, 14, pink, true);
    else {
      line(card.title, 21, pink, true);
      line(card.content);
    }
    grid([
      [
        "回到今日签",
        () => {
          s.which = undefined;
          s.picture = undefined;
        },
      ],
      [
        "随机换一签",
        () => {
          s.bag ??= [];
          if (!s.bag.length)
            s.bag = shuffle(
              rows
                .map((_, j) => j)
                .filter((j) => j !== original && j !== s.which),
            );
          s.which = s.bag.pop();
          s.picture = (1 + (s.picture ?? key)) % names.length;
        },
        1,
      ],
    ]);
    if (!compact)
      note(today + "   ·   " + names.length + " 张插画   ·   仅供娱乐");
  } else if (id === "tarot") {
    const labels = Object.keys(pack.spreads);
    s.form ??= 0;
    s.scope ??= 0;
    const positions = pack.spreads[labels[s.form]];
    cycle(labels, s.form, (v) => {
      s.form = v;
      s.cards = null;
    });
    grid(
      ["全部", "大阿卡纳", "小阿卡纳"].map((k, i) => [
        k,
        () => {
          s.scope = i;
          s.cards = null;
        },
        i === s.scope ? 2 : 0,
      ]),
    );
    if (!s.cards) {
      line("在心里想好一个问题", 19, pink, true);
      const start = u.y;
      for (let i = 0; i < 3; i++) {
        let x = 45 + i * 94;
        box(x, start, 80, compact ? 58 : 128, "#5d5188", 10);
        box(x + 6, start + 6, 68, compact ? 46 : 116, "#8974bc", 8);
        text("✦", x + 40, start + (compact ? 29 : 64), 35, "#ffe5a3");
      }
      u.y += compact ? 67 : 144;
      note(positions.join(" · "));
      grid([
        [
          "抽取 " + positions.length + " 张",
          () => {
            s.cards = shuffle(
              s.scope === 1
                ? rows.slice(0, 22)
                : s.scope === 2
                  ? rows.slice(22)
                  : rows,
            )
              .slice(0, positions.length)
              .map((r) => [r, Math.random() < 0.5]);
            s.page = 0;
            up();
          },
          1,
        ],
      ]);
    } else {
      const [r, rev] = s.cards[s.page];
      line(
        positions[s.page] + " · " + r[0] + (rev ? " 逆位" : " 正位"),
        17,
        pink,
        true,
      );
      photo("Tarot/" + (rev ? "Reverse/" : "") + r[3], size);
      line(r[rev ? 2 : 1]);
      grid([
        ["上一张", () => page(-1, positions.length)],
        [s.page + 1 + " / " + positions.length, null],
        ["下一张", () => page(1, positions.length), 2],
      ]);
      grid([
        [
          "重新抽牌",
          () => {
            s.cards = null;
            up();
          },
          1,
        ],
      ]);
    }
    note("仅供娱乐");
  } else if (id === "genshin") {
    const state = (saved.wish ??= { round: 0, owned: {}, last: [] });
    function selectPool(gold) {
      state.gold = gold;
      save();
    }
    s.page ??= 0;
    note(
      "免费模拟  ·  已收集 " +
        Object.keys(state.owned).length +
        " / " +
        pool.length +
        "  ·  普通十连 " +
        state.round +
        " 次",
    );
    grid(
      [
        ["普通卡池", () => selectPool(false), !state.gold ? 2 : 0],
        ["五星卡池", () => selectPool(true), state.gold ? 2 : 0],
        [
          "十连抽取",
          () => {
            drawTen(state);
            s.book = false;
            s.index = 0;
            save();
            up();
          },
          1,
        ],
        [
          s.book ? "查看结果" : "查看图鉴",
          () => {
            s.book = !s.book;
            s.page = 0;
            s.index = 0;
            up();
          },
          4,
        ],
      ],
      compact ? 4 : 2,
      compact ? 36 : 41,
    );
    if (s.book)
      grid(
        ["全部", "角色", "武器"].map((v, i) => [
          v,
          () => {
            s.filter = i;
            s.page = 0;
            s.index = 0;
          },
          (s.filter || 0) === i ? 2 : 0,
        ]),
      );
    const all = s.book
      ? pool.filter((c) => !s.filter || c.role === (s.filter === 1))
      : restoredHand(state.last);
    const cards = all.slice(
      s.book ? s.page * 10 : 0,
      s.book ? s.page * 10 + 10 : 10,
    );
    if (!s.book) {
      const preview = cards.length !== 10;
      const hand = preview ? poolPreview(!!state.gold) : cards;
      const left = 8,
        width = 344,
        ratio = width / wishWidth,
        y = u.y;
      if (
        !paintWish(
          u.ctx,
          hand,
          (path) => {
            const image = u.loadImage(media[path]);
            return image.width && image.height ? image : undefined;
          },
          left,
          y,
          width,
        )
      ) {
        box(left, y, width, wishHeight * ratio, "#302d44");
        text(
          "正在合成十连图…",
          180,
          y + (wishHeight * ratio) / 2,
          14,
          "#ffffff",
        );
      }
      u.y += wishHeight * ratio + 6;
      if (preview) {
        line("卡池预览 · 点击十连开始收集", 15, pink, true);
        note(
          state.gold
            ? "全部五星，不占普通池次数"
            : state.round % 9 === 0
              ? "下一次十连保底五星"
              : "再抽 " + (10 - (state.round % 9)) + " 次十连触发五星保底",
        );
      } else {
        for (let i = 0; i < 10; i++) {
          area(
            left + (stripStart + i * stripWidth) * ratio,
            y,
            stripWidth * ratio,
            wishHeight * ratio,
            () => {
              s.index = i;
            },
            cards[i].name,
          );
        }
        const card = cards[s.index || 0];
        note(
          "第 " +
            ((s.index || 0) + 1) +
            " 张 · " +
            card.name +
            " · " +
            card.stars +
            " 星 · 已有 " +
            state.owned[card.path] +
            " 张",
        );
        for (const word of wishReply(cards)) {
          const title = word.startsWith("★");
          line(word, title ? 16 : 14, title ? "#a36116" : "#403349", title);
        }
      }
      note("图中的分享和奖励为原版装饰，仅供模拟");
      return;
    }
    const tall = compact
      ? Math.max(54, Math.min(95, (h - 224) / 2))
      : Math.min(218, Math.max(104, (h - 315) / 2));
    cards.forEach((c, i) => {
      const x = 14 + (i % 5) * 67,
        t = u.y + Math.floor(i / 5) * (tall + 6);
      box(
        x,
        t,
        62,
        tall,
        c.stars === 5 ? "#ffd786" : c.stars === 4 ? "#dfc8ff" : "#c8e6ff",
        8,
      );
      art(c.path, x + 2, t + 1, 58, tall - 22, "cover");
      text(c.name, x + 31, t + tall - 12, 11, "#322646", true, "center", 59);
      area(x, t, 62, tall, () => (s.index = i), c.name);
    });
    u.y += 2 * (tall + 6);
    const card = cards[s.index || 0];
    if (card)
      note(
        card.name +
          "   " +
          card.stars +
          " 星  ·  已有 " +
          (state.owned[card.path] || 0) +
          " 张",
      );
    if (s.book)
      grid([
        [
          "上一页",
          () => {
            page(-1, Math.ceil(all.length / 10));
            s.index = 0;
          },
        ],
        [s.page + 1 + " / " + Math.ceil(all.length / 10), null],
        [
          "下一页",
          () => {
            page(1, Math.ceil(all.length / 10));
            s.index = 0;
          },
        ],
      ]);
  }
}

function portraits(u) {
  const { s, media, line, note, grid, ctx, h, loadImage, save, saved, up } = u;
  const index = Object.keys(media)
    .filter((k) => k.startsWith("Genshin/"))
    .map((k) => [
      k,
      k.split("/").pop().slice(0, -4).split("_").slice(1).join("_"),
    ]);
  const pool = s.classic ? index : wives.map((r) => [r.path, r.name, r.work]);
  function next() {
    const q = pick(pool.filter((x) => x[0] !== s.q?.[0]));
    Object.assign(s, {
      q,
      wrong: [],
      hints: 0,
      open: false,
      result: "",
      start: 0,
      list: shuffle([
        q,
        ...shuffle([
          ...new Map(
            pool.filter((x) => x[1] !== q[1]).map((x) => [x[1], x]),
          ).values(),
        ]).slice(0, 3),
      ]),
    });
    up();
  }
  if (!s.q) next();
  const img = loadImage(media[s.q[0]] || s.q[0]);
  if (!s.start && img.width) s.start = Date.now();
  function finish(t) {
    s.result = t;
    s.streak = t === "答对了" ? (s.streak || 0) + 1 : 0;
    saved.best = Math.max(saved.best || 0, s.streak);
    save();
  }
  const sec = s.start ? Math.ceil(120 - (Date.now() - s.start) / 1000) : 120;
  if (!s.result && sec <= 0) finish("时间到");
  if (!s.result) u.animate(500);
  if (s.result) {
    u.photo(s.q[0], Math.max(95, Math.min(460, h - 212)));
    line(s.result + " · " + s.q[1], 18, "#cb3969", true);
    note(s.q[2] || "原神");
    grid([["下一题", next, 1]]);
    return;
  }
  const small = h < 480;
  if (!small || !s.open)
    grid(
      ["Wife 图库 · 516", "原包角色 · 48"].map((t, i) => [
        t,
        () => {
          if (!!s.classic !== !!i) {
            s.classic = !!i;
            delete s.q;
          }
        },
        !!s.classic === !!i ? 2 : 0,
      ]),
    );
  const step = portraitLevel(s.hints, s.wrong.length),
    atLimit = step === sizes.length - 1,
    n = sizes[step];
  note(
    Math.max(0, sec) +
      " 秒  ·  剩 " +
      (3 - s.wrong.length) +
      " 次  ·  清晰度 " +
      (step + 1) +
      "/4  ·  连对 " +
      (s.streak || 0),
  );
  const size = small
    ? Math.max(80, Math.min(160, h - (s.open && !s.result ? 243 : 236)))
    : Math.min(264, h - 325);
  if (img.width) {
    const low = document.createElement("canvas");
    low.width = low.height = n;
    const side = Math.min(img.width, img.height);
    const top = s.classic
      ? Math.max(0, Math.min(img.height - side, img.height * 0.39 - side / 2))
      : 0;
    low
      .getContext("2d")
      .drawImage(img, (img.width - side) / 2, top, side, side, 0, 0, n, n);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(low, 180 - size / 2, u.y, size, size);
    ctx.restore();
  }
  u.y += size + 8;
  if (h >= 480)
    note((s.wrong.length ? "猜错了 · " : "") + "可多次提示，答错也会更清晰");
  grid(
    [
      [
        atLimit ? "已达上限" : "提示",
        atLimit || !s.start ? null : () => s.hints++,
      ],
      [s.open ? "收起候选" : "查看候选", () => (s.open = !s.open), 1],
      ["跳过", next],
    ],
    3,
    small ? 36 : 41,
  );
  if (s.open)
    grid(
      s.list.map(([k, t]) => [
        t,
        !s.start || s.wrong.includes(t)
          ? null
          : () => {
              if (k === s.q[0]) finish("答对了");
              else {
                s.wrong.push(t);
                if (s.wrong.length === 3) finish("机会用完了");
              }
            },
      ]),
      2,
      small ? 36 : 41,
    );
}
