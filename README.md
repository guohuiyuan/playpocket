# 玩点啥 · PlayPocket

[打开网页](https://guohuiyuan.github.io/playpocket/) · [配置插件](public/plugins.json) · [构建记录](https://github.com/guohuiyuan/playpocket/actions) · [AGPL v3](LICENSE)

一个单页的互动口袋。首页可以按分类找玩法、随机打开、收藏，或者通过右上角的管理按钮隐藏不常用的插件。所有玩法在浏览器执行，无需账号和业务后端。GitHub Pages 按需读取固定版本的上游原图。也可选择本地素材 ZIP。存档和偏好只保存在当前浏览器，清除站点数据会丢失进度。

![Astro Koharu 的春日封面](public/spring.webp)

## 春日主题与默认玩法

首页使用 [Astro Koharu](https://github.com/cosZone/astro-koharu/tree/e91d3859f72d18a47a149507f00b77b4c2b7ad72) 的 Vue 移植版，沿用原有 Vite 构建。保留主题封面、三层波浪、两栏布局、粉蓝配色、夜樱模式和圆形主题切换，并为游戏主页重写导航、推荐与卡片。点击月亮切换深浅色，插件管理可关闭动画，也会尊重系统减少动态效果设置。[适配与来源](src/koharu/README.md)

三个渠道合集的站长推荐均为[像素钓鱼](https://guohuiyuan.github.io/playpocket/#mcfish)，网页版另有九个精选玩法。「全部」保留所有当前渠道可用的插件，网页的搜索也覆盖未精选的插件。收藏、最近玩过、主题与小游戏进度保存在本机。

- 悠闲钓鱼等咬钩后在绿色区域收线，连钓和完美收线都会增加获得稀有鱼的机会。继续沿用旧版鱼获、金币和装备。
- 猜成语和猜单词提供按本地日期轮换的每日一题以及自由练习。每个词长独立记录，练习不消耗每日机会。
- 翻牌记忆按 4、8、12 对分别保存最佳步数，三星要求不超过配对数的 1.5 倍。
- 音感挑战支持比较音高、半音挑战和听音辨名，五题结束后逐题复盘。
- [CP 短打](https://guohuiyuan.github.io/playpocket/#cpstory) 在网页版填入两个名字即可抽取 20 条原库精选，选择在线读取或连接原包可用全部 419 条记录。每轮去重抽取。
- [人生重开](https://guohuiyuan.github.io/playpocket/#life) 先选「明日来信」或「流星之夜」，抽取身份，再做两次选择。每个故事有四个结局，可以回退分支，图鉴保存在当前浏览器中。
- [幸运转盘](https://guohuiyuan.github.io/playpocket/#wheel) 展开「更多分组」可选 16 组预设，每次展示 8 项。「换一批」优先换入上批没出现的候选，网页版也可自己填写。

## 单人玩法目录

三个渠道默认只展示一个人能玩的项目。真心话大冒险、骰子壶、猜硬币、惊喜轮盘、同屏投票、同屏国际象棋、石头剪刀布、日语听力文稿和本地词云均已在 [公共配置](public/plugins.json) 的 `disabled` 中下架，源码仍保留。猜成语开局给出释义，缺少释义时用挖空例句或完整读音。

| 分类 | 名称和配置 ID |
| --- | --- |
| 小游戏 | 今日老婆 · Wife `dailywife`、看图猜角色 `wife`、原神抽卡 `genshin`、悠闲钓鱼 `fishing`、翻牌记忆 `memory`、随机抽牌 `poker` |
| 涨知识 | 百人一首 `hyaku`、猜成语 `idiom`、猜单词 `word`、表情猜谜 `emoji`、日语小测 `jp` |
| 趣味测试 | 骂人反击 `curse`、Shindan 测定 `shindan`、音感挑战 `pitch`、人生重开 `life`、灵感牌阵 `tarot`、每日一签 `today` |
| 生活助手 | 摸鱼日历 `moyucalendar`、今天吃什么 `dish`、幸运转盘 `wheel`、口袋空调 `ac`、下班倒计时 `time`、早晚打卡 `sleep`、抽签盒 `lots` |
| 创作工具 | 表情组合 `emojimix`、小作文 `diana`、迷你作曲家 `music`、CP 短打 `cpstory`、趣味文字 `text`、文字海报 `poster`、图片实验室 `photo` |
| 新增小游戏 | 云养猫 `cybercat`、像素钓鱼 `mcfish` |
| 新增工具和趣味测试 | 每日发癫 `fadian`、今日人品 `anotherfortune`、猪猪表情 `pig`、转生模拟 `reborn`、抽象话 `symbols` |
| 连接素材后显示 | 浅草寺求签 `kuji`、一言 `hitokoto`、讲个笑话 `funny`、随机书评 `bookreview`、捧场有梗 `xhstext`、舔狗日记 `tiangou` |

## 单人玩法

- [像素钓鱼](https://guohuiyuan.github.io/playpocket/#mcfish) 每天 50 竿。选择单钓、10 竿、50 竿或自选次数，在背包点物品买卖、切换或维修。工坊支持任选三竿合成、批量合成、附魔与净化。「规则」展示当前装备下的实际概率。三叉戟每次结算三份收获，美西螈每次吃三条鱼，口粮不足时停止。
- 商店使用本机金币、库存和每日行情，固定补货代替玩家供货。交易鱼竿每日限 10 根，其他物品每日限购 30 件。普通购买每满 20 笔获三张半价券。卖出扣 20% 手续费，可用唱片翻倍，垃圾可整批回收。旧档沿用 `mcfish-v1`，保留当前装备和背包，旧备用竿按满耐久无附魔迁移。
- [今日老婆 · Wife](https://guohuiyuan.github.io/playpocket/#dailywife) 从 [zbpwife](https://github.com/FloatTech/zbpwife/tree/e1dba6b28d652ab6f23087a539abf3ab398bb5cb) 的 516 张图中按本地日期和设备存档抽取，随机换一位不覆盖今日结果。可收藏、回看、查看原图。这里或猜角色的「我的图库」导入 zbpwife-main.zip 后，同一页面的两个玩法共用原图。
- [看图猜角色](https://guohuiyuan.github.io/playpocket/#wife) 每题两分钟三次机会，候选默认收起。展开后点击角色名即可作答，网页和 B 站也可手动输入。答错的候选会被划掉，重复作答不扣次数。每题可连续提示，最多三次。每次提示或答错都会让像素块变细一档，提示不消耗答题机会。四档分别为 8、12、16、24 格，提示达到上限时仍是像素图。答对、机会用尽或超时后展示清晰图和答案。Pages 默认使用 Wife 图库，另有歌牌人物，连接 zbpdata 原包可玩 48 位角色，也可以导入自备 ZIP，至少包含四个文件名如 `[作品]人物名.jpg` 的不同人物。
- [原神抽卡](https://guohuiyuan.github.io/playpocket/#genshin) 按 [ZeroBot 的十连逻辑](https://github.com/FloatTech/ZeroBot-Plugin/blob/5e3115ddfe71bc5e8629f195f0a48f3539aee08d/plugin/genshin/ys.go) 依次排列五星角色、四星角色、五星武器、四星武器和三星武器。保留 173 张卡和 20 张配套原图，网页可保存 1920×1080 结果图。普通池首轮和此后每隔九轮十连保底五星，五星池不计轮数。只在本机模拟，图内奖励和分享为原图装饰，无付费功能。
- 本机构建自动读取 `ZBPDATA_ZIP` 或下载目录里的 `zbpdata-main.zip`。没有原包时可在网页中导入。Pages 构建校验固定版本的 Genshin.zip，按需加载本站图层，移动分包使用相同的本地图片。小作文和骂人反击仅在网页版和本地版展示。
- [表情组合](https://guohuiyuan.github.io/playpocket/#emojimix) 提供 20 个表情、210 个离线组合。网页展开更多表情并点击在线查找时，会用所选的两个码点向 Google 表情厨房查找原图，取不到时可以继续用离线组合。
- [百人一首](https://guohuiyuan.github.io/playpocket/#hyaku) 有 100 张歌牌、读音、按编号浏览、随机与对下句。朗读依赖设备的日语语音。和歌和图像索引来自[クジラ Web API](https://api.aoikujira.com/index.php?hyakunin-data=&show=)，绘札来自 Wikimedia Commons。
- [摸鱼日历](https://guohuiyuan.github.io/playpocket/#moyucalendar) 在本机生成日期、下班、发薪日、周末和节日倒计时。支持农历的浏览器会加上春节、端午和中秋。按双休和节日日期计算，不含调休。
- [Shindan 测定](https://guohuiyuan.github.io/playpocket/#shindan) 为五类主题的本地改编，按日期和名字算结果。题库独立编写，不向原站提交个人信息。
- [骂人反击](https://guohuiyuan.github.io/playpocket/#curse) 内置 17 条精选。选择「完整原库」后，可在线读取或选择素材 ZIP，载入「骂我」682 条和「大力骂我」997 条。原库含粗口和冒犯性内容，两档分别洗牌，每轮不重复。展开「试试关键词反击」可用原版指令和关键词与插件互动，输入只在当前页面处理。
- [小作文](https://guohuiyuan.github.io/playpocket/#diana) 提供四篇原库选文和个人文库。选择「完整原库」并连接素材可使用 611 条原始记录与原插件的固定文案功能。含成人话题，按需打开。

## 玩法和创作

- 表情猜谜每轮五题。网页可手填四个汉字，也可展开候选直接点选。两个移动渠道提供选字拼写、退格和候选答案。
- [每日一签](https://guohuiyuan.github.io/playpocket/#today) 把运势标题和完整签文直接绘入签图。正文从右往左竖排，每列最多九字。网页可保存 PNG，未连接素材时提供素色签笺。三个渠道的签图共用原版 `Font/sakura.ttf` 绘出的 106 张透明文字层，题签 45、正文 23，保留原版基线与字距。只需在修改签文时用 Go 1.26.1 及以上版本进入 `scripts/fortune` 运行 `go run . <zbpdata-main.zip 路径>`，检查生成的图层并更新 `tests/fortune.test.mjs` 的校验值。「随机换一签」会更换签文和当前主题的插图，「回到今日签」可取回当天的签文和原图。
- 抽签盒提供 12 组预设。可编辑候选，支持逐项抽取、全部抽出和重置，最多 100 项。
- 图片实验室可在本机叠加 11 种滤镜选项、调色、暗角、边框、旋转和镜像。支持 PNG、JPEG、WebP，导出 PNG 最长边 1800 像素。
- 文字海报提供 6 套模板、4 种画幅、字体、字号、颜色、对齐与文字效果。可随机搭配，字体取决于本机环境。

## 原版素材

在网页右上角点 **插件管理**，选择以下任一方式。设置仅在当前页面有效。

- **选择 ZIP** 直接打开 [FloatTech/zbpdata](https://github.com/FloatTech/zbpdata/tree/4a77ed75d66709f9109005cd669dc328c5c044c7) 的 `zbpdata-main.zip`。浏览器按需读取条目，文件不会上传。原图不转码，保留 GIF、正逆位图和主题内嵌压缩包。建议使用对应版本的原始 ZIP。
- **在线原图** 从上述固定提交的 raw.githubusercontent.com 获取选中的图片、主题或资料库，适合没有 ZIP 的访客。请求只包含资源路径，不发出用户填写的名字、搜索词和存档。网络不可用时可以切回本地 ZIP。

本机开发可在构建后运行 `npm run local`，打开 [原包模式](http://127.0.0.1:4174/web/?local=1)。开发服务器只监听本机，默认读取用户下载目录中的 `zbpdata-main.zip`，自定义路径用 `npm run local -- "path/to/zbpdata-main.zip"`。此模式按 HTTP Range 读取素材，无需复制压缩包。普通静态站不需要运行此服务。

| 内容 | 覆盖范围 |
|---|---|
| 图片 | 猪猪 1,160 张，塔罗正逆位 156 张，扑克牌 54 张，钓鱼物品图，御签 20 个主题共 843 张。未连接时可查猪猪索引，其他玩法可用文字或简化画面。 |
| 随网页打包 | 22,027 条四字成语，2,170 个四级答案，87,790 条按长度分组的英文词条，739 条日语语法，220 道菜谱，106 条签文，226 个转生地区，像素钓鱼 29 项物品等。 |
| 按需读取 | 9 个原始 SQLite 文件在浏览器中只读打开。原库文案保留上游表达，可能含成人话题或冒犯性文字。进入书评首次下载约 17 MiB。 |

[逐目录对照](PORTS.md) 记录主库 109 个目录和 Playground 29 个目录。保留原版素材和可移植规则，同屏玩法不接群钱包和 QQ 身份。局部改编包括钓鱼等待时间和商店、云养猫本机对手、投票传屏，以及部分聚会题目和发癫文案的筛选。成语和单词新版每日题使用新进度键，旧钓鱼和养成存档互相独立。文字编码是自定义格式。

### 重新生成题库

使用 Python 3.11+，备好上述 ZIP 和 [Playground 固定版本](https://github.com/FloatTech/ZeroBot-Plugin-Playground/tree/bd85512a5491232380817ff7b8aea150cf42ea2e) 源码目录。常规构建直接使用仓库内已生成的数据。

```sh
python scripts/import-data.py zbpdata-main.zip ZeroBot-Plugin-Playground
```

脚本从 ZIP 提取并转换所需的数据库、字典和 JSON，在 `public/zbp` 与 `src/packs` 生成前端数据。原包保持不变，原始游戏图包和外部数据库不写入 Git。歌牌和离线组合图随站点提供，丢失时运行 `python scripts/fetch-extras.py` 按索引补齐。设置环境变量 `ZBPDATA_ZIP` 为原包绝对路径后执行 `npm run test:e2e` 可额外验证原图、全部主题与 9 个 SQLite 库。

## 调整首页

网页每次打开读取同目录的 `plugins.json`。编辑 [public/plugins.json](public/plugins.json) 并推送后，工作流会重新发布网页。自行托管时也可以只替换部署目录的 JSON 并刷新页面。示例：

```json
{
  "featured": "dish",
  "picks": ["fishing", "pitch"],
  "enabled": ["dish", "wheel", "fishing", "pitch"],
  "disabled": ["wheel"]
}
```

- `picks` 决定精选页的插件和顺序，省略或无有效条目时直接展示全部。主推位由 `featured` 指定。
- `enabled` 可省略，此时使用注册表全部条目。指定时按数组顺序展示，空数组表示全部下架。
- `disabled` 优先，未知和重复 ID 会被忽略。精选项不可用时显示第一项。
- 每个人的本地隐藏设置在站点配置之后应用，无法通过直接访问 `#插件ID` 打开已下架的玩法。
- 修改 [config/bilibili.json](config/bilibili.json) 和 [config/douyin.json](config/douyin.json) 可分别覆盖主推、精选与顺序，禁用列表与公共配置合并。已上传的静态包需要重新构建、上传才能生效。
- 新增玩法时注册到 [src/catalog.ts](src/catalog.ts)，在 `src/games/` 添加对应的 Vue 组件，使用 `id` 区分同组玩法。组件按需加载。
- 每个插件用一张透明底插画 `artwork/<id>.webp`。执行 `npm run covers` 生成网页索引图和 `dist/covers/<id>/` 下的横版封面、图标、竖版封面。生成时使用本机中文字体和 Playwright，Windows 默认使用 Edge。普通构建直接读取已生成的索引图。发布包名见生成的 `catalog.json`，其中 `dailywife` 对应 `wife.zip`，`wife` 对应 `guess.zip`。
- B 站投稿使用 `dist/releases/bilibili/main.zip`。它按合集实际启用的玩法生成组件清单，只附带这些玩法的封面。`dist/bilibili.zip` 用于开发预览，包含单独投稿的看图猜角色入口。

## 运行和验证

使用 Node.js 22.13+ 和 npm。

```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

浏览器测试读取构建后的三个目录。如使用已安装的 Edge，可将环境变量 `BROWSER_CHANNEL` 设为 `msedge`。预览须通过静态 HTTP 服务，不能双击 index.html。构建产物使用相对路径与哈希路由。

## 三个渠道

| 构建产物 | 使用方式 |
| --- | --- |
| `dist/web/` | 38 项，连接 zbpdata 素材后共 44 项。Pages 自动启用在线原图，所有玩法保留在同一个网站。 |
| `dist/releases/bilibili/` | 每个 ZIP 独立运行。将单个文件交给 [Bilibili Toy](https://www.bilibili.com/toy/publish) 预览。 |
| `dist/releases/douyin-canvas/` | 单画布工程，需用[抖音小站官方工具](https://creator.douyin.com/doubridge/sdk?tab=cli)注入 SDK 并转换。 |
| `dist/releases/douyin/` | 授权并成功执行 pack-douyin.ps1 后生成，含 game.js。 |

移动渠道各有七个包。main 是 21 款轻量合集。wife 为完整画面抽取，guess 为 516 张 Wife 和 48 张原包角色的像素猜题，猜题时最多显示 24×24 像素，结算时显示完整画面。pig、today、tarot、genshin 分别为猪猪表情、每日一签、灵感牌阵和原神抽卡。B 站 wife 和 guess 按审核回执移除一张图，Wife 图库保留 515 张。网页与抖音使用 516 张。针对已生成的分包，可将 POCKET_REVISE_BILI 设为相应 ID 后运行 npm run package:mobile 只更新该 Toy。每包小于 50,000,000 字节。移动版图片离线，动图使用最多 16 帧的图集。抖音版采用点按操作和平台存档，部分玩法简化，保留音效、暂停与安全区适配。B 站猜角色复用网页答题组件，支持输入法、回车和自适应布局。其余移动端玩法采用触控操作。Canvas 在可用区域居中，内容超出时 B 站支持滚轮和拖动。

准备 Node.js 22.16+、ffmpeg 和两个原始 ZIP。默认从用户 Downloads 目录读取，可用 ZBPDATA_ZIP、ZBPWIFE_ZIP 指定绝对路径。运行以下命令。

```powershell
npm ci
npm run mobile
npm run test:mobile
pwsh -File dist/releases/pack-douyin.ps1 -VerifyOnly
pwsh -File dist/releases/pack-douyin.ps1 -Login
```

最后一步需要官方账号授权及 Edge，其他浏览器可传 -Browser 路径。Windows 使用仓库 scripts/douyin-preview.mjs 配合官方模拟器和 Playwright 校验启动、出画与运行错误。单独解压工程时可传 -PreviewScript 指向已安装依赖的仓库中的脚本。脚本验证清单、调用官方模板、检查和打包，再分别验证 Feed 与详情场景，不执行上传。test:mobile 通过浏览器模拟 SDK 及半屏尺寸，发布前仍应在平台预览。dist 根的旧 H5 文件仅用于回归测试，发布以 releases 下的分包为准。CI 只部署网页。移动素材来自本机 ZIP，分发前请核实图片授权。

## 许可

PlayPocket © 2026 guohuiyuan，按 [GNU AGPL v3.0 only](LICENSE) 开源。随包分发的第三方代码保留其各自的 [许可声明](public/THIRD_PARTY_NOTICES.txt)。
