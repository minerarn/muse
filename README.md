# 平安夜小镇 · Christmas Town

一座下着雪的平安夜小镇，部署在 **https://muse.myzwj.com**。

## 玩法

- **点亮圣诞树**：广场中央的圣诞树彩灯逐层亮起，并放一场烟花
- **圣诞倒计时**：实时显示距离圣诞节的天、时、分、秒
- **播放旋律**：用 WebAudio 合成的《铃儿响叮当》，无音频文件
- **心愿墙**：写下心愿挂成彩球，保存在浏览器 localStorage
- **祝福卡**：选一句祝福、签上名字，一键复制发给朋友

## 技术

纯静态单页，无框架、无外部资源：

- `public/index.html` — 全部页面（Canvas 2D 绘制小镇夜景 + 原生 JS 交互）
- `wrangler.jsonc` — Cloudflare Workers 静态资源配置

推送到 `main` 后，Cloudflare Workers Builds 自动部署。
