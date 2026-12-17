export const groups = [
  "全部",
  "小游戏",
  "涨知识",
  "趣味测试",
  "生活助手",
  "创作工具",
];
const entries: [string, string, string, number, string, string][] = [
  [
    "dailywife",
    "今日老婆 · Wife",
    "每日抽角色，收藏喜欢的相遇",
    1,
    "DailyWife",
    "#ffdae6",
  ],
  [
    "wife",
    "看图猜角色",
    "从像素块猜人物，答错会更清晰",
    1,
    "Portrait",
    "#fad5bd",
  ],
  ["genshin", "原神抽卡", "普通与五星卡池，十连收集图鉴", 1, "Wish", "#e1d1fa"],
  ["emojimix", "表情组合", "点两个表情，合成一张贴纸", 5, "Mix", "#ffe196"],
  [
    "moyucalendar",
    "摸鱼日历",
    "看看离周末和发薪日还有多远",
    4,
    "Calendar",
    "#c0e8ed",
  ],
  [
    "shindan",
    "Shindan 测定",
    "选个主题，看看今天的你",
    3,
    "Diagnosis",
    "#ffcfe1",
  ],
  ["hyaku", "百人一首", "翻阅歌牌，听上句选下句", 2, "Poems", "#ffd5bd"],
  [
    "curse",
    "骂人反击",
    "骂我、大力骂我，试试关键词反击",
    3,
    "Curse",
    "#ffcdba",
  ],
  ["diana", "小作文", "阅读原库短文，收藏自己的文章", 5, "Essay", "#edd2eb"],
  ["fishing", "悠闲钓鱼", "把握收线时机，收集十种鱼获", 1, "Lake", "#bcdfed"],
  ["idiom", "猜成语", "看释义，七次猜中", 2, "Quiz", "#ffe69b"],
  ["pitch", "音感挑战", "听一听，哪个音更高？", 3, "Quiz", "#dfd4fc"],
  ["cybercat", "云养猫", "领养、喂食、打工和猫猫 PK", 1, "Cat", "#ffd8c2"],
  [
    "party",
    "真心话大冒险",
    "传递手机，轮流挑战原版题卡",
    1,
    "Party",
    "#ffcfdd",
  ],
  ["dicejar", "骰子壶", "双人比点，平手加赛", 1, "Duel", "#c7dfef"],
  ["coins", "猜硬币", "先猜正面数，再一起投币", 1, "Duel", "#ffdf92"],
  ["rsc", "石头剪刀布", "和机器人比一场，挑战连胜", 1, "Duel", "#cbe9df"],
  ["roulette", "惊喜轮盘", "两人轮流按下六格彩蛋", 1, "Duel", "#e1d9fb"],
  ["vote", "同屏投票", "轮流投票，揭晓现场人气榜", 4, "Vote", "#b8e5f5"],
  ["fadian", "每日发癫", "替换昵称，抽一篇小作文", 5, "Posts", "#ffd5de"],
  ["anotherfortune", "今日人品", "每日分数与专属塔罗", 3, "Cards", "#ead9ff"],
  ["pig", "猪猪表情", "按关键词或编号找原版表情", 5, "Pig", "#ffc4ce"],
  ["mcfish", "像素钓鱼", "收集装备、合成鱼竿、交易鱼获", 1, "Fish", "#a8dfed"],
  ["reborn", "转生模拟", "按原版地区权重重新出发", 3, "Reborn", "#ffdeb0"],
  ["symbols", "抽象话", "把文字变成谐音表情", 5, "Symbols", "#ffe598"],
  ["kuji", "浅草寺求签", "每日一签，查看签文与解说", 3, "Library", "#fbd6c1"],
  ["hitokoto", "一言", "抽一句话，读它的出处", 5, "Library", "#c9e7fd"],
  ["funny", "讲个笑话", "换个名字，读一条程序员笑话", 5, "Library", "#f5e5ac"],
  [
    "bookreview",
    "随机书评",
    "按书名找书评，或者随便翻翻",
    2,
    "Library",
    "#c0e7d9",
  ],
  [
    "jptingroom",
    "日语听力文稿",
    "搜索原文与听力材料简介",
    2,
    "Library",
    "#cecffa",
  ],
  ["xhstext", "捧场有梗", "切换捧场与有梗文案", 5, "Library", "#ffd0dc"],
  ["cpstory", "CP 短打", "用两个人名替换原文角色", 5, "Library", "#f9c5d9"],
  ["tiangou", "舔狗日记", "随机读一篇原版日记", 5, "Library", "#ffc6ae"],
  ["dish", "今天吃什么", "抽道家常菜，看看做法", 4, "Recipe", "#ffcdbb"],
  ["word", "猜单词", "用颜色线索猜出英文单词", 2, "Quiz", "#c8ecce"],
  ["wheel", "幸运转盘", "选个主题，转出今天的决定", 4, "Luck", "#ffd5da"],
  ["life", "人生重开", "选两次，收集八种结局", 3, "Adventure", "#c3e4f6"],
  ["emoji", "表情猜谜", "看表情，填成语或点选答案", 2, "Quiz", "#ffdf93"],
  ["memory", "翻牌记忆", "翻出配对，挑战三星", 1, "Memory", "#d5cdf5"],
  ["jp", "日语小测", "用五道题练习日常日语", 2, "Quiz", "#ffcfd9"],
  ["ac", "口袋空调", "开机，调温，听一阵白噪声", 4, "Life", "#bfebed"],
  ["tarot", "灵感牌阵", "78 张牌与七套原版牌阵", 3, "Cards", "#d6cdfb"],
  ["chess", "同屏国际象棋", "和身边的人来一局", 1, "Board", "#f5dfbc"],
  ["poker", "随机抽牌", "从一副扑克牌里不放回抽取", 1, "Board", "#c1e8d6"],
  ["today", "每日一签", "抽今日签，也能随机换签", 3, "Cards", "#ffdb9c"],
  ["time", "下班倒计时", "离自由还有多久？", 4, "Life", "#bcdff5"],
  ["music", "迷你作曲家", "点按琴键，录下自己的旋律", 5, "Music", "#e2d7fd"],
  ["sleep", "早晚打卡", "记录每一次入睡和醒来", 4, "Life", "#c7d4ff"],
  ["text", "趣味文字", "翻转英文，试试卦象与汉字编码", 5, "Tools", "#c1e6dd"],
  ["words", "本地词云", "从一段文字里找出高频词", 5, "Tools", "#f9dd9f"],
  ["poster", "文字海报", "挑选模板，设计专属壁纸", 5, "Tools", "#d3d2ff"],
  ["photo", "图片实验室", "调色、滤镜、像素与相框", 5, "Tools", "#b9dfef"],
  ["lots", "抽签盒", "挑一组候选，不重复抽取", 4, "Luck", "#ffdab4"],
];
export const catalog = entries.map(
  ([id, name, desc, group, component, bg]) => ({
    id,
    name,
    desc,
    group,
    component,
    bg,
  }),
);
export type Item = (typeof catalog)[number];
export type Config = {
  enabled?: string[];
  disabled?: string[];
  featured?: string;
  picks?: string[];
};
export function resolveItems(config: Config, hidden: string[] = []) {
  const list = config.enabled ?? catalog.map((x) => x.id);
  if (
    (config.picks !== undefined &&
      (!Array.isArray(config.picks) ||
        !config.picks.every((x) => typeof x === "string"))) ||
    !Array.isArray(list) ||
    !list.every((x) => typeof x === "string") ||
    (config.disabled !== undefined &&
      (!Array.isArray(config.disabled) ||
        !config.disabled.every((x) => typeof x === "string")))
  )
    throw Error("配置格式错误");
  return [...new Set(list)]
    .map((id) => catalog.find((x) => x.id === id))
    .filter(
      (x): x is Item =>
        !!x && !config.disabled?.includes(x.id) && !hidden.includes(x.id),
    );
}
export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
export function grade(answer: string, guess: string) {
  const inventory = [...answer];
  const marks = [...guess].map((c, i) => {
    if (c === inventory[i]) {
      inventory[i] = "";
      return "hit";
    }
    return "miss";
  });
  return marks.map((m, i) => {
    if (m === "hit") return m;
    const index = inventory.indexOf(guess[i]);
    if (index < 0) return "miss";
    inventory[index] = "";
    return "near";
  });
}
export function load<T>(key: string, initial: T): T {
  try {
    const v = JSON.parse(localStorage.getItem("playpocket:" + key) ?? "null");
    return v ?? initial;
  } catch {
    return initial;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem("playpocket:" + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function dateKey(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function frequency(text: string) {
  const map = new Map<string, number>();
  const words =
    typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter("zh", { granularity: "word" }).segment(text)]
          .filter((x) => x.isWordLike)
          .map((x) => x.segment)
      : (text.match(/[a-z0-9]+|[\u4e00-\u9fff]{1,2}/gi) ?? []);
  for (const w of words) {
    const k = w.toLowerCase();
    if (!"的了在有和是我你它这就与".split("").includes(k))
      map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
}
