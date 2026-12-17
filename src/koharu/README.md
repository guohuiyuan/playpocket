# Astro Koharu 主题适配

来源为 [cosZone/astro-koharu](https://github.com/cosZone/astro-koharu/tree/e91d3859f72d18a47a149507f00b77b4c2b7ad72)，版本 e91d3859f72d18a47a149507f00b77b4c2b7ad72，按 [GNU AGPL v3](../../LICENSE) 分发。2026-12-17 由 PlayPocket 贡献者适配。图片沿用上游主题随附素材，权利归原作者。

| 当前文件 | 上游文件 | 变动 |
| --- | --- | --- |
| tokens.css | src/styles/theme/index.css | 主题变量 |
| transition.css | src/styles/theme/theme-transition.css | 主题过渡样式 |
| cover.css | src/styles/components/cover.css | 取封面遮罩与标题样式 |
| wave.css | src/styles/components/wave.css | 改用原生 CSS 滤镜，精简旧版浏览器前缀 |
| Wave.vue | src/components/ui/cover/wave.tsx | React JSX 转 Vue 模板 |
| public/spring.webp | public/img/site_header_1920.webp | 桌面封面，原文件改名 |
| public/spring-mobile.webp | public/img/site_header_800.webp | 手机封面，原文件改名 |

页面结构参考上游 Header、Cover 和 TwoColumnLayout，在 src/App.vue 与 src/style.css 内对接插件页面。不需要安装 Astro、博客 CMS、React 或服务端运行时。
