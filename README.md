# Decision Models Atlas

中文决策模型技术图谱及客服 Agent 实验室 V3。

- 站点：https://decision-models-atlas.zhangwen.site/
- Demo：https://decision-models-atlas.zhangwen.site/demo.html
- 默认离线运行；真实决策调用需要用户在浏览器中输入测试密钥并授权计费。完整真实模式可使用本地网关，见 [接入说明](lab-readme.md)。真实接口的 CORS 和供应商行为仍需联调确认。

## 开发与验证

Node.js 22+。无需安装网站运行依赖。

```sh
node scripts/check.mjs
node test-gateway.mjs
node gateway.mjs
```

访问 http://127.0.0.1:8787/demo.html。`gateway.mjs` 与测试来自 V2 源码包；V3 直接调用模式保留在原 HTML 中。网关测试采用模拟 HTTP，不消耗模型额度。

## 持续部署

默认使用 [Cloudflare Pages 原生 GitHub 集成](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)。项目 `decision-models` 监听本仓库，推送到 `main` 自动发布，其他分支用于预览。GitHub Actions 只运行 CI，无需配置 Cloudflare 部署密钥。

Pages 在仓库根目录运行以下命令，任一校验失败都会停止构建。发布目录为 `dist`，文件清单见 `scripts/build.mjs`。

```sh
node scripts/check.mjs && node test-gateway.mjs && node scripts/build.mjs
```

迁移时先验证新项目，再切换自定义域名。原 Direct Upload 项目 `decision-models-atlas` 保留用于回退。

## 注意

所有客服数据均为合成数据。模型替身实验不证明真实模型性能。不要提交真实客户数据或任何 API Key。本项目尚未选定开源许可证；公开源码不等于授予任意复用许可。
