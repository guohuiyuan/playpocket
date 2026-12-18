# ZeroBot 纯前端移植对照

按固定提交的 plugin/ 一级目录核对。相同目录下的子玩法分开列出。一个目录可对应多项玩法，也可能只移植其中一部分。配置使用网页 ID。

三个渠道默认仅开放单人玩法。已实现的 `party`、`dicejar`、`coins`、`roulette`、`vote`、`chess`、`rsc`、`jptingroom`、`words` 均已下架。

## [ZeroBot-Plugin-Playground](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin) · 29 个目录

| 目录 | 网页 ID 或处理情况 |
|---|---|
| [anotherfortune](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/anotherfortune) | `anotherfortune` 每日分数和 78 张正逆位解读。无外部奖励图片。 |
| [chatgpt](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/chatgpt) | 外部接口、账号或在线服务，未接入 |
| [chinesebqb](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/chinesebqb) | 需另行获取外部表情索引和图片。当前 `pig` 仅对应主库猪猪表情。 |
| [cybercat](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/cybercat) | `cybercat` 喂养、心情、1–9 小时打工和本机对手。猫图接口、共享交易和排行未接入。 |
| [draw](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/draw) | 可改为本地插件详情卡，尚未实现原服务图。 |
| [exJiangRed](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/exJiangRed) | 示例代码 |
| [exXiaoGuoFan](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/exXiaoGuoFan) | 示例代码 |
| [fadian](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/fadian) | `fadian` 从原模板选取 8 篇，替换昵称。未收录全库。 |
| [fgopickup](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/fgopickup) | 需要外部卡池数据更新。 |
| [fyzhq](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/fyzhq) | 需另行核对 go-fyzhq 的转换依赖，尚未移植。 |
| [games](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/games) | 骰子壶 `dicejar`、猜硬币 `coins`、石头剪刀布 `rsc`。保留骰子平局重投、六点特殊计分和硬币分档，采用本局积分，去掉群钱包。 |
| [ghrepo](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/ghrepo) | 外部接口、账号或在线服务，未接入 |
| [klala](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/klala) | 外部接口、账号或在线服务，未接入 |
| [kokomi](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/kokomi) | 外部接口、账号或在线服务，未接入 |
| [moegozh](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/moegozh) | 外部接口、账号或在线服务，未接入 |
| [movies](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/movies) | 外部接口、账号或在线服务，未接入 |
| [ottoshout](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/ottoshout) | 外部接口、账号或在线服务，未接入 |
| [partygame](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/partygame) | 真心话大冒险 `party` 采用 31 道真心话和 12 个挑战，20 秒未选随机抽取。轮盘 `roulette` 改为双人六格彩蛋。 |
| [playwright](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/playwright) | 依赖机器人或系统进程，未移植 |
| [qqci](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/qqci) | 依赖机器人或系统进程，未移植 |
| [qqclean](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/qqclean) | 依赖机器人或系统进程，未移植 |
| [recall](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/recall) | 依赖机器人或系统进程，未移植 |
| [rsshub](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/rsshub) | 依赖机器人或系统进程，未移植 |
| [slash](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/slash) | 依赖机器人或系统进程，未移植 |
| [subweibo](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/subweibo) | 依赖机器人或系统进程，未移植 |
| [tgyj](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/tgyj) | 依赖机器人或系统进程，未移植 |
| [vote](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/vote) | `vote` 同屏轮流投票，60 秒无人投票截止。无 QQ 身份校验。 |
| [youdaotranslate](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/youdaotranslate) | 外部接口、账号或在线服务，未接入 |
| [ytdlp](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e/plugin/ytdlp) | 依赖机器人或系统进程，未移植 |

## [ZeroBot-Plugin](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin) · 109 个目录

| 目录 | 网页 ID 或处理情况 |
|---|---|
| [ahsai](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/ahsai) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [aichat](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/aichat) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [aichatcfg](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/aichatcfg) | 依赖群事件、身份、计时或共享状态，未实现 |
| [aifalse](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/aifalse) | 依赖群事件、身份、计时或共享状态，未实现 |
| [aiimage](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/aiimage) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [airecord](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/airecord) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [aiwife](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/aiwife) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [alipayvoice](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/alipayvoice) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [animetrace](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/animetrace) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [antiabuse](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/antiabuse) | 依赖群事件、身份、计时或共享状态，未实现 |
| [atri](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/atri) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [autowithdraw](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/autowithdraw) | 依赖群事件、身份、计时或共享状态，未实现 |
| [baiduaudit](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/baiduaudit) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [base16384](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/base16384) | `text` 汉字编码改编，格式不保证互通 |
| [base64gua](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/base64gua) | `text` 卦象编码改编，格式不保证互通 |
| [baseamasiro](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/baseamasiro) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [bilibili](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/bilibili) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [bilibiliparse](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/bilibiliparse) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [bilibilipush](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/bilibilipush) | 依赖群事件、身份、计时或共享状态，未实现 |
| [bookreview](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/bookreview) | `bookreview` 读取原 SQLite 库，需连接素材 |
| [breakrepeat](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/breakrepeat) | 依赖群事件、身份、计时或共享状态，未实现 |
| [chat](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/chat) | `ac` 本机空调和白噪音 |
| [chatcount](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/chatcount) | 依赖群事件、身份、计时或共享状态，未实现 |
| [chess](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/chess) | `chess` 同屏棋局 |
| [choose](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/choose) | `wheel` 16 组候选转盘，可换一批，网页版支持“还是”分隔 |
| [chouxianghua](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/chouxianghua) | `symbols` 本地谐音表情字典 |
| [chrev](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/chrev) | `text` 英文字母翻转 |
| [coser](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/coser) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [cpstory](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/cpstory) | `cpstory` 网页版内置 20 条原库精选，连接素材后可读取全部 419 条记录，支持双人名替换和去重抽取 |
| [crypter](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/crypter) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [curse](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/curse) | `curse` 两档单人语录与本地关键词反击。内置 17 条精选，可按需读取原库 1,679 条 |
| [dailynews](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/dailynews) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [danbooru](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/danbooru) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [diana](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/diana) | `diana` 精选、个人录入和原库 611 条，原文仅网页按需读取。 |
| [dish](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/dish) | `dish` 220 道菜谱，含材料和步骤 |
| [drawlots](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/drawlots) | `lots` 名单抽取改编 |
| [driftbottle](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/driftbottle) | 依赖群事件、身份、计时或共享状态，未实现 |
| [emojimix](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/emojimix) | `emojimix` 离线 210 组，网页另有按原表在线双向查找。 |
| [emozi](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/emozi) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [event](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/event) | 依赖群事件、身份、计时或共享状态，未实现 |
| [font](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/font) | `poster` 本地画布排版，采用系统字体 |
| [fortune](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/fortune) | `today` 106 条签文绘入原包 20 个主题的底图，标题居中、正文竖排，网页可保存签图 |
| [funny](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/funny) | `funny` 读取原 SQLite 库，需连接素材 |
| [genshin](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/genshin) | `genshin` 本地十连、普通和五星池、图鉴。连接原包读取 173 张卡图。 |
| [gif](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/gif) | `photo` 基础图像操作，未实现原动图模板 |
| [github](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/github) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [guessmusic](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/guessmusic) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [handou](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/handou) | `idiom` 22,027 条四字成语，七次猜测和拼音反馈 |
| [hitokoto](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/hitokoto) | `hitokoto` 读取原 SQLite 库，需连接素材 |
| [hs](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/hs) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [hyaku](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/hyaku) | `hyaku` 100 首与绘札，替换数据源，支持编号、随机、朗读与对句。 |
| [inject](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/inject) | 依赖群事件、身份、计时或共享状态，未实现 |
| [jandan](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/jandan) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [jptingroom](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/jptingroom) | `jptingroom` 原库文字查询，不含远程音频。需连接素材。 |
| [kfccrazythursday](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/kfccrazythursday) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [llm](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/llm) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [lolicon](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/lolicon) | 含不适合默认分发的内容或依赖审核，未实现 |
| [lolimi](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/lolimi) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [magicprompt](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/magicprompt) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [manager](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/manager) | 依赖群事件、身份、计时或共享状态，未实现 |
| [mcfish](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/mcfish) | `mcfish` 单人钓鱼、逐竿属性、合成修复、附魔、净化、回收、动态商店、交易限额、优惠券、概率明细。单机补货、本地金币、缩短等待，缺粮时保留美西螈。`fishing` 是独立收线玩法。 |
| [midicreate](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/midicreate) | `music` 浏览器演奏与录音，未移植 MIDI 指令 |
| [minecraftobserver](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/minecraftobserver) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [movies](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/movies) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [moyu](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/moyu) | `time` 本机倒计时 |
| [moyucalendar](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/moyucalendar) | `moyucalendar` 本地日历与倒计时，可导出 PNG。 |
| [music](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/music) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [nativesetu](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/nativesetu) | 含不适合默认分发的内容或依赖审核，未实现 |
| [nbnhhsh](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/nbnhhsh) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [nihongo](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/nihongo) | `jp` 739 条语法可查，五题测验只使用有释义的记录 |
| [niuniu](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/niuniu) | 依赖群事件、身份、计时或共享状态，未实现 |
| [novel](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/novel) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [nsfw](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/nsfw) | 含不适合默认分发的内容或依赖审核，未实现 |
| [nsfwauto](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/nsfwauto) | 含不适合默认分发的内容或依赖审核，未实现 |
| [nwife](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/nwife) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [omikuji](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/omikuji) | `kuji` 读取原 SQLite 库，需连接素材 |
| [pig](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/pig) | `pig` 原版 1,160 条索引，连接素材后可读图 |
| [poker](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/poker) | `poker` 含原 54 图独立抽取、经典 52 张不放回 |
| [qqwife](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/qqwife) | 依赖群事件、身份、计时或共享状态，未实现 |
| [qzone](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/qzone) | 依赖群事件、身份、计时或共享状态，未实现 |
| [realcugan](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/realcugan) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [reborn](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/reborn) | `reborn` 沿用原地区和性别权重、失败概率 |
| [robbery](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/robbery) | 依赖群事件、身份、计时或共享状态，未实现 |
| [rsshub](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/rsshub) | 依赖群事件、身份、计时或共享状态，未实现 |
| [runcode](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/runcode) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [saucenao](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/saucenao) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [score](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/score) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [setutime](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/setutime) | 含不适合默认分发的内容或依赖审核，未实现 |
| [shadiao](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/shadiao) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [shindan](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/shindan) | `shindan` 本地五主题改编，不调用原站。 |
| [sleepmanage](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/sleepmanage) | `sleep` 本机早晚打卡 |
| [steam](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/steam) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [tarot](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/tarot) | `tarot` 78 张正逆位与七套牌阵，按牌位说明抽取 |
| [thesaurus](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/thesaurus) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [tiangou](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/tiangou) | `tiangou` 读取原 SQLite 库，需连接素材 |
| [tracemoe](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/tracemoe) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [translation](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/translation) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [wallet](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/wallet) | 依赖群事件、身份、计时或共享状态，未实现 |
| [wantquotes](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/wantquotes) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [warframeapi](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/warframeapi) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [wife](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/wife) | 单人 `dailywife` 每日抽取与收藏。看图猜角色 `wife` 支持 Wife 516 张、歌牌人物、原包角色和自带 ZIP，三次机会，展开候选后可直接点选，网页与 B 站也支持手输，答对、猜错用尽次数和超时均展示清晰图。可多次提示，提示和答错共用三次清晰度提升。移动端分为 wife 与 guess 两包。 |
| [wordcount](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/wordcount) | `words` 本地文本词频 |
| [wordle](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/wordle) | `word` 5–7 字母四级题库，原词典校验，无联网翻译 |
| [wtf](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/wtf) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [xhstext](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/xhstext) | `xhstext` 读取原 SQLite 库，需连接素材 |
| [ygocdb](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/ygocdb) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [ygotrade](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/ygotrade) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
| [ymgal](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/ymgal) | 尚可探索本地改编或需要补充离线资料，未实现 |
| [yujn](https://github.com/FloatTech/ZeroBot-Plugin/tree/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/yujn) | 原逻辑需要额外接口、外部资源、模型或服务，未实现 |
