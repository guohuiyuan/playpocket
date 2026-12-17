# 玩点啥 · PlayPocket

[打开网页](https://guohuiyuan.github.io/playpocket/) · [配置插件](public/plugins.json) · [构建记录](https://github.com/guohuiyuan/playpocket/actions) · [AGPL v3](LICENSE)

一个单页的互动口袋。首页可以按分类找玩法、随机打开、收藏，或者通过右上角的管理按钮隐藏不常用的插件。所有玩法在浏览器执行，无账号、后端、远程 API 或第三方 CDN。静态资源通过同源 HTTP 加载。存档和偏好只保存在当前浏览器，清除站点数据会丢失进度。

![Astro Koharu 的春日封面](public/spring.webp)

## 春日主题与默认玩法

首页使用 [Astro Koharu](https://github.com/cosZone/astro-koharu/tree/e91d3859f72d18a47a149507f00b77b4c2b7ad72) 的 Vue 移植版，沿用原有 Vite 构建。保留主题封面、三层波浪、两栏布局、粉蓝配色、夜樱模式和圆形主题切换，并为游戏主页重写导航、推荐与卡片。点击月亮切换深浅色，插件管理可关闭动画，也会尊重系统减少动态效果设置。[适配与来源](src/koharu/README.md)

三个渠道都优先展示悠闲钓鱼和九个精选玩法。「全部」保留所有当前渠道可用的插件，网页的搜索也覆盖未精选的插件。收藏、最近玩过、主题与小游戏进度保存在本机。

- 钓鱼等咬钩后在绿色区域收线，连钓和完美收线都会增加获得稀有鱼的机会。继续沿用旧版鱼获、金币和装备。
- 猜成语和猜单词提供按本地日期轮换的每日一题以及自由练习。每个词长独立记录，练习不消耗每日机会。
- 翻牌记忆按 4、8、12 对分别保存最佳步数，三星要求不超过配对数的 1.5 倍。
- 音感挑战支持比较音高、半音挑战和听音辨名，五题结束后逐题复盘。
- 人生重开有明日来信与流星之夜两条路线，可收集八种结局。

## 玩法目录

| 分类 | 名称和配置 ID |
| --- | --- |
| 小游戏 | 悠闲钓鱼 `fishing`、翻牌记忆 `memory`、同屏国际象棋 `chess`、随机抽牌 `poker` |
| 涨知识 | 猜成语 `idiom`、猜单词 `word`、表情猜谜 `emoji`、日语小测 `jp` |
| 趣味测试 | 音感挑战 `pitch`、人生重开 `life`、灵感牌阵 `tarot`、每日一签 `today` |
| 生活助手 | 今天吃什么 `dish`、幸运转盘 `wheel`、口袋空调 `ac`、下班倒计时 `time`、早晚打卡 `sleep`、抽签盒 `lots` |
| 创作工具 | 迷你作曲家 `music`、双人故事机 `story`、趣味文字 `text`、本地词云 `words`、文字海报 `poster`、图片实验室 `photo` |

部分灵感来自 [ZeroBot-Plugin](https://github.com/FloatTech/ZeroBot-Plugin)。项目以 Vue 3 和 TypeScript 重新实现单机玩法，不运行机器人，不使用上游图片包和数据库。初版内置小型自编题库，组件可独立替换。文字编码采用自定义格式，与机器人密文不互通。图像与文字均在本地处理。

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
- 新增玩法时注册到 [src/core.ts](src/core.ts)，在 `src/games/` 添加对应的 Vue 组件，使用 `id` 区分同组玩法。组件按需加载。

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
| `dist/web/` | 24 款。GitHub Pages 从 main 的 Actions 工作流发布。 |
| `dist/bilibili.zip` | 17 款。包根有 index.html，在 [Bilibili Toy](https://www.bilibili.com/toy/publish) 预览并按账号权限提交。 |
| `dist/douyin/` 与 `dist/douyin.zip` | 17 款。通用竖屏 H5 输入产物，使用[抖音小站官方工具](https://creator.douyin.com/doubridge/sdk?tab=cli)继续转换及预览。 |

渠道版共用一个首页，默认移除搜索框、自由文字输入、图片上传，以及部分题材和抽签功能。构建时排除 Tools 组件，强制禁用 text、words、poster、photo。自定义转盘改用预设候选项，猜词只提供点选。两个平台包都不接入账号、排行榜、云存档或站外跳转。平台审核、转换结果、包体上限、声音和存储能力须以对应平台的真机预览为准。CI 只向 GitHub Pages 部署，另外两个 H5 包作为工作流附件提供。

## 许可

PlayPocket © 2026 guohuiyuan，按 [GNU AGPL v3.0 only](LICENSE) 开源。随包分发的第三方代码保留其各自的 [许可声明](public/THIRD_PARTY_NOTICES.txt)。
