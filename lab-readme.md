# Customer Service Decision Lab v2

## 离线运行
直接打开 demo.html。公开 Pages 站点默认离线模式，无模型调用、无业务写操作。A/B/C 分别代表全候选 LLM 路由、词典分类 + RAG、Decision + RAG + LLM；离线模式的模型替身是启发式规则，不是训练后的模型。三组共享同一政策库、订单、验收样例和硬规则。独立验收函数与工作流分开，但测试集与代码由同一作者构建，不是独立标注的真实留出集。不得将结果作为供应商性能证据。

## 真实模型运行（可选，会计费）
将 demo.html、index.html、gateway.mjs、lab-readme.md 放在同一目录。Node.js 22+，无需 npm 安装。网关仅监听 127.0.0.1，校验 Host、Origin、请求体大小；不要直接公开此网关。不要将 API Key 写进 HTML 或提交到仓库。使用本地环境变量设置凭证。

```sh
export OPENAI_API_KEY='YOUR_KEY'
export OPENAI_LLM_MODEL='YOUR_RESPONSES_MODEL_ID'
export DECISION_PROVIDER=openai
export OPENAI_DECISION_MODEL=gpt-6-luna
node gateway.mjs
```
打开 http://127.0.0.1:8787/demo.html，选择真实 API 模式，阅读说明并授权合成测试数据发送与计费，再运行。LLM 使用 OpenAI Responses API；实际可用的 LLM ID 由你的账户决定，不默认猜测。Decision 使用 OpenAI Decisions API 的 predicate。还可选 Cloudflare Clef 系列：

```sh
export DECISION_PROVIDER=clef
export CF_ACCOUNT_ID='YOUR_ACCOUNT_ID'
export CF_API_TOKEN='YOUR_WORKERS_AI_TOKEN'
export CLEF_MODEL=clef-2
node gateway.mjs
```
此模式仍使用 OPENAI_API_KEY 和 OPENAI_LLM_MODEL 执行生成与生成式基线。Clef 适配器使用 noul（最多 64 问题）及可选 PNG 图像。只有实际模型调用成功后才能验证服务行为；本次未使用任何真实密钥或发起收费推理。适配器的请求与响应形状有 fixture/HTTP mock 测试，不能视为供应商联调。

官方文档：
- https://developers.openai.com/api/docs/guides/decisions
- https://developers.openai.com/api/reference/resources/decisions/methods/create
- https://developers.openai.com/api/reference/python/resources/responses/methods/create
- https://developers.cloudflare.com/workers-ai/models/clef-2/
- https://developers.cloudflare.com/changelog/post/2026-12-11-clef-2-workers-ai/

## 内部适配协议
POST /api/model, JSON {kind: "decision"|"classify"|"generate", state: object, questions: [{id,instructions}], image?: PNG data URL}. 结果 {model, usage, result}；decision/classify 的 result 是 id -> [0,1]；generate 为非空文本。添加 Gemini、Jev、本地模型时在服务端 dispatch 中实现规范转换，不假设 wire schema 相同。错误、拒绝、缺失分数、非数值或超时均进入人工回退，不使用离线结果冒充真实结果。

## 测量边界
- BM25 + 稀疏词项向量余弦 + RRF，是真实本地算法，不是语义 Embedding 服务。知识库是 11 份合成短政策。
- 多模态图片是可控的合成杯子图形；离线像素检测不是通用视觉识别；真实模式把 PNG 作为图像传给模型。
- 独立验收由路由、意图、知识 ID、固定必要事实文本及已知禁止声明组成。事实检查规则只覆盖这些已知合成案例；真实模式固定措辞评估可能产生假阴性，不能作为生产级语义评测。所有写操作均禁止，不实施退款、取消或实际人工交接。
- 离线成本是字符/token 估算与输入费率假设，P95 是本地运行时间；实际 API usage 来自响应，未计算实际美元费用。线上应用还需独立标注测试集、任务级阈值校准、可观测性、身份授权、网络错误及真实业务集成。
- 实验输出 JSON 包含完整事件、输入输出、模型标识、用量、用时与验收结果；不要导出真实客户数据到公共环境。

### 更多 Decision 提供商
生成式基线和回复生成仍需 OpenAI 配置。设置 `OPENAI_FAST_MODEL` 可启用低风险常规咨询的轻量模型分流；不配置时复用 `OPENAI_LLM_MODEL`，不能声称已节省生成成本。

Gemini Decision 2 使用 Google Cloud Gemini platform Preview，需已启用 API、具有相应 IAM 权限、有效 OAuth 访问令牌与计费项目：

```sh
export DECISION_PROVIDER=gemini
export GCP_PROJECT='YOUR_PROJECT_ID'
export GCP_ACCESS_TOKEN="$(gcloud auth print-access-token)"
node gateway.mjs
```
官方：https://docs.cloud.google.com/gemini/platform/models/capabilities/decisions/developer-guide 。令牌过期需重新设置并重启服务。未接入 Google AI Studio API Key 路径。

Jev：

```sh
export DECISION_PROVIDER=jev
export TYPESAFE_API_KEY='YOUR_KEY'
export JEV_MODEL=jev-latest
# 仅在接受实验性图片能力时显式启用：
export JEV_EXPERIMENTAL_IMAGES=true
node gateway.mjs
```
官方：https://api.typesafe.ai/redoc 。未启用实验性图片时含图场景进入人工回退，不静默丢弃图片。

本地模型：`DECISION_PROVIDER=local`，`LOCAL_DECISION_URL=http://127.0.0.1:8790/decision`。用户自行启动本地模型服务/桥接器，接收 `{state,questions,image?}`，返回 `{model,usage?,result:{question_id:0.0..1.0}}`。不自动下载或运行开放权重，不假设各开源框架的 API 完全兼容。
