# muse

部署在 https://muse.myzwj.com 的圣诞树网站。

当前版本基于开源项目 xmas（MIT 许可，原项目 https://xmas.heyoct.com ）的构建产物：
WebGL 粒子圣诞树，可挂照片/视频卡片、换主题与背景场景、八音盒音乐、手势操作。

## 结构

- `public/index.html`：网页版入口（约 0.3 MB）
- `public/offline.html`：完整单文件版，「分享文件」功能以它为底打包
- `public/assets/`：字体与手势模型。二进制资源以 `.b64` 文本存放，
  由 `src/worker.js` 在请求时解码返回；`gesture.*.js` 为文本直接提供
- `src/worker.js`：Cloudflare Worker，解码二进制资源；`/api/share` 分享链接接口
  需要 R2 存储，未开通时返回 501
- `wrangler.jsonc`：Workers 配置，推送到 main 后由 Workers Builds 自动部署

## 说明

- 分享链接功能需要开通 Cloudflare R2 并绑定存储桶后才能启用；
  分享文件（离线单文件）不依赖服务器，可直接使用。
- 本仓库为公开仓库，不要提交任何密钥。
