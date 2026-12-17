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

现有 `decision-models-atlas` Pages 项目采用 Direct Upload，不能原地切换成原生 Git 集成。使用 GitHub Actions + Wrangler，保留现有项目及自定义域名。`.github/workflows/deploy.yml` 在 PR 运行校验，在 `main` push 或手动触发时校验并部署。仅发布明确列出的四个公开文件，不发布仓库其余内容。

首次配置：创建公开仓库 `calvingit/decision-models-atlas`；在 Cloudflare 创建自定义 API Token，权限 `Account > Cloudflare Pages > Edit`，资源限目标账户。注意该权限可涉及该账户下的其他 Pages 项目。将 token 和账户 ID 分别设置为 GitHub Actions Secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。不要写入源代码或提交记录。

若已安装并登录 GitHub CLI，可在解压后的项目目录执行：

```sh
git init -b main
git add .
git commit -m 'Import Decision Models Atlas V3 and Pages CI'
gh repo create calvingit/decision-models-atlas --public --source=. --remote=origin
gh secret set CLOUDFLARE_ACCOUNT_ID --repo calvingit/decision-models-atlas
gh secret set CLOUDFLARE_API_TOKEN --repo calvingit/decision-models-atlas
git push -u origin main
gh run watch --repo calvingit/decision-models-atlas
```

若仓库已经存在，跳过 `gh repo create`，并先检查远程分支，避免覆盖已有历史。首次上线需确认 Actions 任务成功、Cloudflare production deployment commit 对应，以及两个公开页面实际访问正常。

参考：[Cloudflare 官方 CI 部署文档](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)。

## 注意

所有客服数据均为合成数据。模型替身实验不证明真实模型性能。不要提交真实客户数据或任何 API Key。本项目尚未选定开源许可证；公开源码不等于授予任意复用许可。
