import { pick, shuffle, grade, dateKey } from "../src/core";
import {
  idiomHint,
  reelPosition,
  catchTier,
  memoryStars,
  puzzleIndex,
} from "../src/play";
import {
  chapters,
  roles,
  endings,
  presets,
  wheelExtras,
  themes,
} from "../src/shared";
import { idioms } from "../src/data";
import * as F from "../src/fish";
import poems from "../src/packs/poems.json";
import mix from "../src/packs/mix.json";
import poker from "../src/packs/poker.json";
import idiomBytes from "../public/zbp/idiom.bin";
import wordBytes from "../public/zbp/word.bin";
import jpBytes from "../public/zbp/jp.bin";
import dishBytes from "../public/zbp/dish.bin";
import { gunzipSync, strFromU8 } from "fflate";

const pink = "#ce3a6b",
  purple = "#635195",
  range = (n) => Array.from({ length: n }, (_, i) => i);
const data = {};
function dataset(key) {
  return (data[key] ??= JSON.parse(
    strFromU8(
      gunzipSync(
        { idiom: idiomBytes, word: wordBytes, jp: jpBytes, dish: dishBytes }[
          key
        ],
      ),
    ),
  ));
}
const timeText = (ms) =>
  [
    Math.floor(ms / 3600000),
    Math.floor(ms / 60000) % 60,
    Math.floor(ms / 1000) % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
function quiz(u) {
  const { line, note, grid, up, id, s, saved, save } = u;
  const word = id === "word",
    daily = word || id === "idiom";
  s.len ??= 5;
  s.turn ??= 1;
  s.score ??= 0;
  const key = id + s.len + dateKey();
  const rows = word
    ? dataset("word")[s.len - 5][0]
    : id === "emoji"
      ? idioms
      : dataset(id);
  const get = (i) => (word ? i : i[0]);
  const reset = () => {
    delete s.q;
    up();
  };
  if (daily) {
    grid(
      ["每日一题", "自由练习"].map((t, i) => [
        t,
        () => {
          s.free = !!i;
          reset();
        },
        !!s.free === !!i ? 2 : 0,
      ]),
    );
    if (word)
      grid(
        [5, 6, 7].map((n) => [
          n + " 字母",
          () => {
            s.len = n;
            reset();
          },
          s.len === n ? 4 : 0,
        ]),
      );
  } else note("第 " + s.turn + " / 5 题    ·    答对 " + s.score + " 题");
  if (!s.q) {
    const q =
      daily && !s.free ? rows[puzzleIndex(dateKey(), rows.length)] : pick(rows);
    const ans = get(q);
    const others = [];
    for (const r of shuffle(rows)) {
      if (
        get(r) !== ans &&
        !others.some((x) => get(x) === get(r)) &&
        (id !== "jp" || (r[1] && r[1] !== q[1]))
      )
        others.push(r);
      if (others.length === (daily ? 8 : 3)) break;
    }
    s.q = {
      ans,
      q,
      options: shuffle([q, ...others]),
      guesses: [],
      letters: [],
      keys: shuffle([
        ...ans,
        ...shuffle(idioms.flatMap((i) => [...i[0]])).slice(0, 8),
      ]),
    };
    if (daily && !s.free && saved[id]?.key === key) s.q = saved[id].q;
  }
  const a = s.q;
  function submit(t) {
    if (a.done || a.guesses.includes(t)) return;
    a.guesses.push(t);
    a.done =
      !daily || t === a.ans || a.guesses.length >= (word ? s.len + 1 : 7);
    if (t === a.ans) s.score++;
    if (daily && !s.free) {
      saved[id] = { key, q: a };
      save();
    }
  }
  if (word) line("猜一个 " + s.len + " 字母的单词", 18, purple, true);
  else if (id === "idiom") {
    line(idiomHint(a.q), 17, purple, true);
    note("首字读音 · " + a.q[1].split(" ")[0]);
  } else if (id === "jp") line(a.q[0], 20, purple, true);
  else line(a.q[2], 30);
  if (daily) {
    note("绿色为位置正确，黄色为位置不对");
    for (const attempt of a.guesses) {
      const marks = grade(a.ans, attempt);
      grid(
        [...attempt].map((c, i) => [
          c,
          null,
          { hit: 3, near: 5, miss: 7 }[marks[i]],
        ]),
        attempt.length,
        32,
      );
    }
  }
  if (a.done) {
    const win = a.guesses.includes(a.ans);
    line(
      (win ? "答对了！" : "答案 · ") + (id === "jp" ? a.q[1] : a.ans),
      18,
      pink,
      true,
    );
    if (id === "emoji") note(a.q[3]);
    if (id === "idiom") note(a.q.slice(1).join("  "));
    if (!daily && s.turn === 5)
      line("本轮成绩 " + s.score + " / 5", 19, purple, true);
    grid([
      [
        daily ? "继续练习" : s.turn === 5 ? "再来一局" : "下一题",
        () => {
          reset();
          if (daily) s.free = true;
          else if (s.turn === 5) {
            s.turn = 1;
            s.score = 0;
          } else s.turn++;
        },
        1,
      ],
    ]);
    return;
  }
  if (id === "emoji") {
    grid(range(4).map((_, i) => [a.keys[a.letters[i]] || "·", null, 4]));
    grid(
      a.keys.map((c, i) => [
        c,
        a.letters.length === 4 || a.letters.includes(i)
          ? null
          : () => a.letters.push(i),
      ]),
      6,
    );
    grid([
      ["退一格", () => a.letters.pop()],
      [
        "提交",
        a.letters.length === 4
          ? () => submit(a.letters.map((i) => a.keys[i]).join(""))
          : null,
        1,
      ],
      [a.open ? "收起候选" : "查看候选", () => (a.open = !a.open)],
    ]);
    if (!a.open) return;
  }
  grid(
    a.options.map((x) => [
      id === "jp" ? x[1] : get(x),
      a.guesses.includes(get(x)) ? null : () => submit(get(x)),
    ]),
    daily ? 3 : id === "jp" ? 1 : 2,
    id === "jp" ? 56 : 42,
  );
}

function fishing(u) {
  const { s, saved, grid, line, note, art, box, text, area, save, up } = u;
  const f = (s.state ??= saved.fish = F.restore(saved.fish || {}));
  F.resetDay(f);
  s.tab ??= "背包";
  s.n ??= 5;
  s.page ??= 0;
  function message(msg) {
    s.message = msg;
    delete s.chosen;
    save();
  }
  function cast(n) {
    if (s.wait) return;
    s.wait = true;
    s.message = "等待上钩…";
    setTimeout(
      () => {
        const loot = F.cast(f, n);
        s.wait = false;
        message(
          Object.entries(loot)
            .map(([k, v]) => k + " × " + v)
            .join("   ") || "次数或耐久不足，请检查装备和余粮",
        );
        u.request();
      },
      850 / (1 + f.lure),
    );
  }
  note(
    "今日 " +
      f.used +
      " / 50 竿   ·   金币 " +
      f.coins +
      "   ·   图鉴 " +
      f.seen.length +
      " / " +
      F.items.length,
  );
  box(14, u.y, 332, 74, "#d8f2f4");
  art(F.imageFor(f.pet ? "美西螈" : f.rod), 24, u.y + 5, 62, 62);
  text(
    f.pet
      ? "美西螈  ·  余粮 " + F.food(f)
      : f.rod + "   耐久 " + f.life + " / " + F.maxLife(f.rod),
    208,
    u.y + 25,
    17,
    purple,
    true,
  );
  text(
    "诱钓 " + f.lure + "   眷顾 " + f.luck + "   维修 " + f.repairs + " / 10",
    208,
    u.y + 50,
    13,
  );
  u.y += 82;
  grid(
    [1, 10, 50].map((n) => [
      n === 1 ? "钓鱼" : n + " 连钓",
      s.wait ? null : () => cast(n),
      n === 1 ? 1 : 0,
    ]),
  );
  if (s.message) line(s.message, 14, pink, true);
  if (s.wait) return;
  grid([
    ["−", () => (s.n = Math.max(1, s.n - 1))],
    ["自选 " + s.n + " 竿", () => cast(s.n), 2],
    ["＋", () => (s.n = Math.min(50, s.n + 1))],
  ]);
  if (!f.life && !f.spares.length && !f.pet)
    grid([
      ["补领木竿", () => message(F.rescue(f) ? "已装备木竿" : "无法领取"), 1],
    ]);
  if (F.count(f, "美西螈"))
    grid([
      [
        f.pet ? "使用鱼竿" : "装备美西螈",
        () => {
          f.pet = !f.pet;
          save();
        },
      ],
    ]);
  grid(
    ["背包", "商店", "工坊", "图鉴", "规则"].map((t) => [
      t,
      () => {
        s.tab = t;
        s.page = 0;
        s.chosen = null;
        s.message = "";
      },
      t === s.tab ? 2 : 0,
    ]),
  );
  if (s.tab === "规则") {
    line(
      "上钩率 " +
        (100 - F.odds(f).air) +
        "% · 每天最多 50 竿。连续钓鱼按耐久、余粮和今日余量结算。每 75 点进度获得净化书。",
    );
    note(
      "商店每日补货，卖出扣除手续费。用同级备用竿修复或三合一升级。海之眷顾改善收获，诱钓缩短等待。",
    );
    return;
  }
  if (s.tab === "工坊") {
    note("进度 " + f.progress + " / 75 · 备用竿 " + f.spares.length);
    grid(
      ["诱钓", "海之眷顾"].map((k) => [
        k + " × " + F.count(f, k),
        () => message(F.enchant(f, k)),
      ]),
    );
    grid([
      [
        "净化诅咒",
        () => message(F.cleanse(f, 1) ? "已净化" : "需要诅咒和净化书"),
      ],
      ["回收垃圾", () => message("获得 " + F.recycle(f, true) + " 金币")],
    ]);
    f.spares.forEach((g) => {
      note(g.rod + " · 耐久 " + g.life + " · 诱 " + g.lure + " · 眷 " + g.luck);
      grid([
        ["装备", () => message(F.equip(f, g) ? "已装备" : "无法装备")],
        ["修复", () => message(F.repair(f, g) ? "已修复" : "请检查竿型和耐久")],
        [
          "三合一",
          () => {
            const n = F.craft(
              f,
              f.spares.filter((x) => x.rod === g.rod).slice(0, 3),
            );
            message(n < 0 ? "需要三根同级竿" : "合成成功 " + n + " 根");
          },
        ],
      ]);
    });
    return;
  }
  const buy = s.tab === "商店",
    book = s.tab === "图鉴";
  const list = F.items.filter(
    (x) => book || (buy ? f.stock[x.名称] > 0 : F.count(f, x.名称) > 0),
  );
  if (!list.length) {
    note("背包还是空的，试试钓鱼吧。");
    return;
  }
  const pages = Math.ceil(list.length / 6);
  if (s.page >= pages) s.page = pages - 1;
  if (s.chosen && !book) {
    const k = s.chosen,
      g = buy ? undefined : f.spares.find((a) => a.rod === k);
    const price = F.quote(f, k, 1, buy, g, false);
    grid([
      [
        k + " · " + (buy ? "买入" : "卖出") + " " + price,
        () => message(F.trade(f, k, 1, buy, g)),
        1,
      ],
      ["取消", () => (s.chosen = null)],
    ]);
    if (!buy && k !== "唱片" && F.count(f, "唱片"))
      grid([
        ["使用唱片翻倍出售", () => message(F.trade(f, k, 1, false, g, true))],
      ]);
  }
  if (pages > 1)
    grid([
      ["上一页", () => (s.page = (s.page + pages - 1) % pages)],
      [s.page + 1 + " / " + pages, null],
      ["下一页", () => (s.page = (s.page + 1) % pages)],
    ]);
  const part = list.slice(s.page * 6, s.page * 6 + 6);
  part.forEach(({ 名称: k }, i) => {
    const x = 14 + (i % 3) * 113,
      t = u.y + Math.floor(i / 3) * 82;
    box(x, t, 106, 76, "white");
    art(F.imageFor(k), x + 30, t + 2, 46, 46);
    text(
      k +
        (book
          ? f.seen.includes(k)
            ? " ✓"
            : ""
          : " × " + (buy ? f.stock[k] : F.count(f, k))),
      x + 53,
      t + 61,
      12,
    );
    area(
      x,
      t,
      106,
      76,
      () => {
        s.chosen = k;
        s.message = book ? k + "  ·  基础价 " + F.find(k).价格 : "";
      },
      k,
    );
  });
  u.y += Math.ceil(part.length / 3) * 82;
}

export function game(u) {
  const {
    id,
    s,
    saved,
    grid,
    line,
    note,
    enter,
    h,
    animate,
    save,
    photo,
    up,
    sound,
    stop,
    request,
    box,
    text,
    ctx,
  } = u;
  const now = new Date(),
    day = dateKey();
  const title = (t) => line(t, 21, pink, true);
  const cycle = (list, i, fn) =>
    grid([
      ["‹ 上一个", () => fn((i + list.length - 1) % list.length)],
      [list[i], null, 4],
      ["下一个 ›", () => fn((i + 1) % list.length)],
    ]);
  const restart = () => grid([["重新开始", () => enter(id), 2]]);
  if (["jp", "idiom", "word", "emoji"].includes(id)) return quiz(u);

  if (id === "mcfish") return fishing(u);
  if (id === "emojimix") {
    const codes = [...new Set(mix.flatMap((a) => a.split("_")))];
    const char = (k) => String.fromCodePoint(parseInt(k.slice(1), 16));
    s.a ??= codes[0];
    s.b ??= codes[1];
    s.which ??= "a";
    const key = mix.includes(s.a + "_" + s.b)
      ? s.a + "_" + s.b
      : s.b + "_" + s.a;
    photo("mix/" + key + ".png", Math.max(83, Math.min(200, h - 350)));
    grid([
      ["左边 " + char(s.a), () => (s.which = "a"), s.which === "a" ? 2 : 0],
      ["右边 " + char(s.b), () => (s.which = "b"), s.which === "b" ? 2 : 0],
      [
        "随机组合",
        () => {
          [s.a, s.b] = pick(mix.filter((x) => x !== key)).split("_");
        },
        1,
      ],
    ]);
    grid(
      codes.map((k) => [
        char(k),
        () => {
          s[s.which] = k;
          s.which = s.which === "a" ? "b" : "a";
        },
        s[s.which] === k ? 4 : 0,
      ]),
      5,
      40,
    );
    note("点选两枚表情 · 210 种组合");
  } else if (id === "hyaku") {
    s.no ??= Math.floor(Math.random() * poems.length);
    const p = poems[s.no];
    note("第 " + (s.no + 1) + " 首  ·  " + p.sakusya);
    photo("hyaku/" + p.no + ".jpg", Math.max(100, Math.min(250, h - 368)));
    line(p.kami, 17, purple, true);
    note(p.kami_kana);
    if (!s.ask || s.chosen) {
      line(p.simo);
      note(p.simo_kana);
    }
    if (s.ask && !s.chosen)
      grid(
        s.ask.map((x) => [x, () => (s.chosen = x)]),
        1,
      );
    if (s.chosen) title(s.chosen === p.simo ? "答对了" : "再试一首吧");
    function turn(i) {
      s.no = (100 + i) % 100;
      s.ask = s.chosen = null;
      up();
    }
    grid([
      ["上一首", () => turn(s.no - 1)],
      ["随机", () => turn(Math.floor(Math.random() * 100)), 2],
      ["下一首", () => turn(s.no + 1)],
    ]);
    grid([
      [
        "对下句",
        () => {
          s.ask = shuffle([
            p.simo,
            ...shuffle(poems.filter((r) => r !== p))
              .slice(0, 3)
              .map((x) => x.simo),
          ]);
          s.chosen = null;
        },
        1,
      ],
    ]);
  } else if (id === "life") {
    s.mode ??= 0;
    const c = chapters[s.mode],
      branch = c.paths[s.branch];
    const unlocked = saved.endings || [];
    note("已收集 " + unlocked.length + " / 8 个结局");
    if (!s.role) {
      cycle(
        chapters.map((a) => a.name),
        s.mode,
        (i) => (s.mode = i),
      );
      line(c.intro, 18);
      grid([["开始人生", () => (s.role = pick(roles)), 1]]);
    } else {
      title(c.name + " · " + s.role);
      if (s.end != null) {
        title(endings[s.end][0]);
        line(endings[s.end][1]);
        restart();
      } else if (branch) {
        line(branch.scene);
        grid(
          branch.choices.map((t, i) => [
            t,
            () => {
              s.end = s.mode * 4 + s.branch * 2 + i;
              saved.endings = [...new Set([...unlocked, s.end])];
              save();
            },
            2,
          ]),
          1,
        );
      } else {
        line(c.intro);
        grid(
          c.paths.map((p, i) => [p.label, () => (s.branch = i), 2]),
          1,
        );
      }
      grid([
        [
          "退回上一步",
          () => {
            if (s.end != null) delete s.end;
            else if (branch) delete s.branch;
            else delete s.role;
          },
        ],
      ]);
    }
    if (unlocked.length) note(unlocked.map((i) => endings[i][0]).join(" · "));
  } else if (id === "dish") {
    const dishes = dataset("dish");
    s.dish ??= pick(dishes);
    title(s.dish[0]);
    grid([
      [
        "随机换一道",
        () => {
          s.dish = pick(dishes.filter((x) => x !== s.dish));
          up();
        },
        1,
      ],
    ]);
    note(s.dish[1]);
    line(s.dish[2]);
  } else if (id === "shindan") {
    const names = [
      "小春",
      "小夏",
      "小秋",
      "小冬",
      "小星",
      "阿橘",
      "团子",
      "小满",
      "海盐",
      "薄荷",
      "晚风",
      "棉花糖",
    ];
    s.t ??= 0;
    s.n ??= 0;
    cycle(
      themes.map((a) => a[0]),
      s.t,
      (i) => {
        s.t = i;
        s.result = "";
      },
    );
    cycle(names, s.n, (i) => {
      s.n = i;
      s.result = "";
    });
    grid([
      [
        "开始测定",
        () => {
          let seed = 2166136261;
          for (const c of [day, s.t, names[s.n]].join("/"))
            seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
          function rand() {
            seed ^= seed << 13;
            seed ^= seed >>> 17;
            seed ^= seed << 5;
            return seed >>> 0;
          }
          const [a, b, c] = themes[s.t].slice(1).map((t) => {
            const vals = t.split("|");
            return vals[rand() % vals.length];
          });
          s.result = a + b + "，" + c + "。";
          s.rank = rand() % 101;
        },
        1,
      ],
    ]);
    if (s.result) {
      title(s.result);
      note("今日幸运值 " + s.rank + " / 100");
    }
  } else if (id === "memory") {
    s.count ??= 8;
    s.steps ??= 0;
    function reset(n) {
      s.count = n;
      s.tiles = shuffle([...range(n), ...range(n)]);
      s.steps = 0;
      s.open = [];
      s.found = [];
      s.start = Date.now();
      s.end = 0;
    }
    if (!s.tiles) reset(s.count);
    grid(
      [4, 8, 12].map((n) => [n + " 对", () => reset(n), s.count === n ? 2 : 0]),
    );
    if (s.open.length === 2 && Date.now() >= s.clear) s.open = [];
    if (!s.end) animate(180);
    note(
      s.found.length / 2 +
        " / " +
        s.count +
        " 对 · " +
        s.steps +
        " 步 · " +
        Math.round(((s.end || Date.now()) - s.start) / 1000) +
        " 秒",
    );
    grid(
      s.tiles.map((v, i) => {
        const found = s.found.includes(i),
          open = s.open.includes(i);
        return [
          found || open ? "桃梨橘葡梅杏柚樱茶松竹兰"[v] : "✿",
          found || open || s.open.length === 2
            ? null
            : () => {
                s.open.push(i);
                if (s.open.length === 2) {
                  s.steps++;
                  if (s.tiles[s.open[0]] === v) {
                    s.found.push(...s.open);
                    s.open = [];
                    if (s.found.length === s.tiles.length) s.end = Date.now();
                  } else s.clear = Date.now() + 700;
                }
              },
          found ? 3 : open ? 5 : 4,
        ];
      }),
      s.count === 12 ? 6 : 4,
      Math.min(69, Math.max(34, (h - 221) / 4)),
    );
    if (s.end) title("完成 " + "★".repeat(memoryStars(s.steps, s.count)));
    grid([["重新开始", () => reset(s.count), 1]]);
  } else if (id === "poker") {
    s.deck ??= shuffle(
      poker.filter((x) =>
        /^(?:[2-9]|10|[AJQK])(?:heart|spade|diamond|club)\.jpg$/.test(x),
      ),
    );
    grid(
      ["经典 52 张", "原版 54 张"].map((v, i) => [
        v,
        () => {
          s.full = !!i;
          s.card = null;
        },
        !!s.full === !!i ? 2 : 0,
      ]),
    );
    if (s.card) photo("Poker/" + s.card, Math.max(135, Math.min(365, h - 262)));
    else title("♠  ♥  ♣  ♦");
    note(s.full ? "含双王 · 每次独立抽取" : "还剩 " + s.deck.length + " 张");
    grid([
      [
        "抽一张",
        s.full || s.deck.length
          ? () => (s.card = s.full ? pick(poker) : s.deck.pop())
          : null,
        1,
      ],
      ["重新洗牌", () => enter(id)],
    ]);
  } else if (id === "cybercat") {
    const c = (saved.cat ??= {
      food: 60,
      joy: 64,
      xp: 0,
      at: Date.now(),
      wins: 0,
    });
    const dt = Math.floor((Date.now() - c.at) / 60000);
    if (dt > 0) {
      c.food = Math.max(0, c.food - dt);
      c.joy = Math.max(0, c.joy - Math.floor(dt / 2));
      c.at = Date.now();
    }
    const level = Math.floor(c.xp / 50) + 1;
    line(c.food < 20 ? "🙀" : c.joy > 80 ? "😻" : "🐱", 54);
    title("小橘  Lv." + level);
    for (const [label, value, color] of [
      ["饱腹", c.food, "#ffc064"],
      ["心情", c.joy, "#ff8b9c"],
    ]) {
      note(label + "  " + value + " / 100");
      box(22, u.y, 316, 10, "#e8e0ed");
      box(22, u.y, (316 * value) / 100, 10, color);
      u.y += 18;
    }
    grid(
      ["喂食", "逗猫", "打工", "猫猫 PK"].map((t, i) => [
        t,
        () => {
          if (i > 1 && c.food < 15) {
            s.msg = "肚子饿了，先喂食吧";
            return;
          }
          c.food = Math.min(100, Math.max(0, c.food + [20, -3, -14, -10][i]));
          c.joy = Math.min(100, Math.max(0, c.joy + [3, 16, -9, 4][i]));
          const won = i === 3 && Math.random() < 0.3 + c.joy / 200;
          if (won) c.wins++;
          c.xp += won ? 15 : [2, 4, 10, 3][i];
          s.msg =
            i === 3
              ? won
                ? "赢过了邻家猫咪！"
                : "被邻家猫咪打败了"
              : t + "成功！";
          save();
        },
        i === 0 ? 1 : 0,
      ]),
      2,
    );
    note((s.msg || "摸摸我的头吧") + " · 经验 " + c.xp + " · 胜场 " + c.wins);
  } else if (id === "fishing") {
    const lake = (saved.lake ??= { bag: [], seen: [], coins: 0, level: 1 });
    const names = [
      "小虾",
      "鲫鱼",
      "海草",
      "鲈鱼",
      "鲤鱼",
      "河豚",
      "热带鱼",
      "金枪鱼",
      "锦鲤",
      "月光鱼",
    ];
    note(
      "鱼竿 Lv." +
        lake.level +
        " · 金币 " +
        lake.coins +
        " · 图鉴 " +
        lake.seen.length +
        "/10",
    );
    photo("lake.png", Math.min(215, Math.max(94, h - 360)));
    const pos = s.cast ? reelPosition(Date.now() - s.cast) : 0;
    box(20, u.y, 320, 16, "#f9cb8a");
    box(130, u.y, 100, 16, "#7bd4bb");
    box(19 + pos * 3.15, u.y - 3, 6, 22, purple);
    u.y += 31;
    if (s.cast) animate(28);
    grid([
      [
        s.cast ? "立即收线" : "抛竿",
        () => {
          if (!s.cast) {
            s.cast = Date.now();
            s.msg = "指针进入绿色区时收线";
            return;
          }
          const hit = Math.abs(reelPosition(Date.now() - s.cast) - 50) <= 16;
          s.cast = 0;
          const tier = catchTier(Math.random(), lake.level, hit, 0);
          const n =
            names[
              pick(
                [
                  [0, 1, 2, 3],
                  [4, 5, 6, 7],
                  [8, 9],
                ][tier],
              )
            ];
          lake.bag.push(n);
          if (!lake.seen.includes(n)) lake.seen.push(n);
          s.msg = (hit ? "完美！" : "收获 ") + n;
          save();
        },
        1,
      ],
      [
        "出售全部",
        () => {
          lake.coins += lake.bag.reduce((v, k) => v + 1 + names.indexOf(k), 0);
          lake.bag = [];
          save();
        },
      ],
      [
        "升级 " + lake.level * 10,
        lake.coins >= lake.level * 10
          ? () => {
              lake.coins -= lake.level * 10;
              lake.level++;
              save();
            }
          : null,
      ],
    ]);
    line(s.msg || "点抛竿，抓准时机收线");
    note("背包 " + lake.bag.length + " · " + lake.seen.join("、"));
  } else if (id === "wheel") {
    const groups = { ...presets, ...wheelExtras },
      list = Object.keys(groups);
    s.theme ??= 0;
    const items = groups[list[s.theme]].split("，");
    s.theta ??= 0;
    if (s.stop) {
      const left = Math.max(0, (s.stop - Date.now()) / 1900);
      s.theta = s.dest - 6 * Math.PI * left ** 3;
      if (left) animate(17);
      else {
        s.stop = 0;
        s.result = items[s.index];
      }
    }
    cycle(list, s.theme, (k) => {
      if (!s.stop) {
        s.theme = k;
        s.result = "";
      }
    });
    const r = Math.min(139, Math.max(86, (h - 270) / 2)),
      cy = u.y + r + 17,
      d = (Math.PI * 2) / items.length;
    ctx.save();
    ctx.translate(180, cy);
    ctx.rotate(s.theta);
    items.forEach((t, i) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -d / 2, d / 2);
      ctx.fillStyle = ["#fdbfcf", "#c1e8ed", "#ffd5a3", "#d9d0fe"][i % 4];
      ctx.fill();
      text(t, r * 0.64, 0, 12, "#373053", true, "center", r * 0.64);
      ctx.rotate(d);
    });
    ctx.restore();
    text("▼", 180, cy - r, 23, pink, true);
    box(163, cy - 17, 34, 34, "white", 17);
    text("✿", 180, cy, 21, pink);
    u.y = cy + r + 10;
    title(s.stop ? "转动中…" : s.result || "今天就选…");
    grid([
      [
        "开始转动",
        s.stop
          ? null
          : () => {
              s.index = Math.floor(Math.random() * items.length);
              s.dest = -s.index * d - Math.PI / 2;
              s.stop = Date.now() + 1900;
            },
        1,
      ],
    ]);
  } else if (id === "pitch" || id === "music") {
    if (id === "pitch") {
      s.score ??= 0;
      s.round ??= 1;
      if (!s.pair) s.pair = shuffle(range(8)).slice(0, 2);
      title("哪一个音更高？");
      note("第 " + s.round + " / 5 题 · 已答对 " + s.score + " 题");
      grid([
        [
          "听两个音",
          () => {
            sound(s.pair[0]);
            setTimeout(() => {
              if (u.active()) sound(s.pair[1]);
            }, 700);
          },
          1,
        ],
      ]);
      grid(
        ["第一个", "第二个"].map((v, i) => [
          v,
          s.msg
            ? null
            : () => {
                const win = s.pair[i] > s.pair[1 - i];
                if (win) s.score++;
                s.msg = win ? "答对了！" : "再听听两个音的差别";
              },
        ]),
      );
      if (s.msg) {
        note(s.msg);
        grid([
          [
            s.round === 5 ? "再来一轮" : "下一题",
            () => {
              if (s.round === 5) enter(id);
              else {
                s.round++;
                delete s.pair;
                delete s.msg;
              }
            },
            2,
          ],
        ]);
      }
    } else {
      s.notes ??= [];
      s.tempo ??= 400;
      const keys = ["1", "2", "3", "4", "5", "6", "7", "1̇"];
      title("迷你作曲家");
      grid(
        keys.map((k, i) => [
          k,
          () => {
            sound(i);
            if (!s.play && s.notes.length < 64) s.notes.push(i);
          },
          i % 2 ? 4 : 2,
        ]),
        4,
        62,
      );
      line(s.notes.map((i) => keys[i]).join(" ") || "点琴键录下第一段旋律");
      grid([
        [
          s.play ? "停止" : "播放",
          () => {
            if (s.play) {
              s.play = false;
              stop();
              return;
            }
            let i = 0;
            s.play = true;
            const replay = () => {
              if (!s.play || !u.active() || i >= s.notes.length) {
                s.play = false;
                request();
                return;
              }
              sound(s.notes[i++]);
              setTimeout(replay, s.tempo);
            };
            replay();
          },
          1,
        ],
        ["撤销", () => s.notes.pop()],
        ["清空", () => (s.notes = [])],
      ]);
      grid(
        [250, 400, 650].map((ms, i) => [
          ["快", "中", "慢"][i],
          () => (s.tempo = ms),
          s.tempo === ms ? 2 : 0,
        ]),
      );
    }
  } else if (id === "ac") {
    s.temp ??= 26;
    line(s.on ? "❄" : "○", 60, purple);
    title(s.on ? s.temp + " °C" : "空调已关闭");
    grid([
      ["−", () => (s.temp = Math.max(16, s.temp - 1))],
      [
        s.on ? "关机" : "开机",
        () => {
          s.on = !s.on;
          if (s.on) sound("wind", true);
          else stop();
        },
        1,
      ],
      ["＋", () => (s.temp = Math.min(30, s.temp + 1))],
    ]);
    note("开启后播放白噪声");
  } else if (id === "sleep") {
    const log = (saved.log ??= []);
    title(day);
    if (saved.since) {
      animate(1000);
      line("已休息 " + timeText(now - saved.since), 18, purple, true);
    }
    grid([
      [
        saved.since ? "早安 · 结束记录" : "晚安 · 开始记录",
        () => {
          if (saved.since) {
            log.unshift(day + " · 休息 " + timeText(Date.now() - saved.since));
            log.splice(7);
            saved.since = 0;
          } else saved.since = Date.now();
          save();
        },
        1,
      ],
    ]);
    for (const row of log) note(row);
  } else if (id === "moyucalendar" || id === "time") {
    const t = (saved.off ??= 1080);
    const end = new Date(now);
    end.setHours(Math.floor(t / 60), t % 60, 0, 0);
    const left = Math.max(end - now, 0);
    line(day + " · 星期" + "日一二三四五六"[now.getDay()], 19, purple, true);
    title(left ? timeText(left) : "今天已下班！");
    animate(1000);
    grid([
      [
        "提前 15 分",
        () => {
          saved.off = Math.max(0, t - 15);
          save();
        },
      ],
      [end.toTimeString().slice(0, 5), null],
      [
        "推迟 15 分",
        () => {
          saved.off = Math.min(1439, t + 15);
          save();
        },
      ],
    ]);
    if (id === "moyucalendar") {
      s.pay ??= saved.pay || 10;
      note(
        now.getDay() % 6 === 0
          ? "今天是周末"
          : "距周末还有 " + (6 - now.getDay()) + " 天",
      );
      const target = new Date(
        now.getFullYear(),
        now.getMonth() + Number(now.getDate() > s.pay),
        s.pay,
      );
      line("距离发薪日还有 " + Math.ceil((target - now) / 86400000) + " 天");
      grid([
        [
          "−",
          () => {
            s.pay = saved.pay = Math.max(1, s.pay - 1);
            save();
          },
        ],
        ["每月 " + s.pay + " 日", null],
        [
          "＋",
          () => {
            s.pay = saved.pay = Math.min(28, s.pay + 1);
            save();
          },
        ],
      ]);
      for (const [m, d, k] of [
        [1, 1, "元旦"],
        [5, 1, "劳动节"],
        [10, 1, "国庆节"],
      ]) {
        const holiday = new Date(now.getFullYear(), m - 1, d, 23, 59);
        if (holiday < now) holiday.setFullYear(holiday.getFullYear() + 1);
        note(k + " · 还有 " + Math.floor((holiday - now) / 86400000) + " 天");
      }
    }
  }
}
