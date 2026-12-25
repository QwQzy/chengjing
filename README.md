# 澄境 · Chengjing

> 为 AI 时代打造的零广告、沉浸美学浏览器起始页。  
> 纯原生 HTML / CSS / JS 构建，零构建依赖、离线秒开、数据 100% 留存本地。

## 设计理念

现代浏览器的默认首页充斥着信息流、弹窗与广告。**澄境（Chengjing）** 希望把新标签页还给专注与灵感：用克制的雕塑感时钟与自然光影沉淀心境，同时把你最常用的 AI 模型聚合为一条极速键盘指令栏——打开浏览器，直接开始思考与提问。

## 核心特性

- **AI 聚合直达**：内置 Claude、ChatGPT、Perplexity、DeepSeek、Kimi、Gemini、Grok、豆包以及 Google / Bing 入口，可自由开关显示。
  - 支持 URL 传参的平台直接带上提问进入对话；
  - 暂不支持 URL 传参的平台自动将提问复制到剪贴板并跳转，粘贴即发；
  - 直接输入域名或网址也会自动识别并跳转访问。
- **多模型同问**：按下 `Shift + Enter` 或点击 **多模型**，一键将同一个问题同时发送给多个自定义勾选的 AI 对比回答。
- **斜杠指令与提示词视角**：
  - 输入 `/c`、`/g`、`/p`、`/d`、`/k`、`/m`、`/x`、`/db`、`/s`、`/b` 快速切换或单次指定模型；
  - 内置「深度解析 / 信达雅翻译 / 代码与架构 / 文字润色 / 提炼要点」5 个快捷 Prompt 胶囊，一键包裹提问语境。
- **沉浸动态光影 & 自定义壁纸**：
  - 内置 6 套 Canvas 2D 实时自然光影场景（山岚暮色、极地流光、雨雾竹庭、琥珀沙丘、静海星潮、拂晓霞光），离线零延迟，并自动联动全局强调色；
  - 支持上传本地高清图片（通过 IndexedDB 本地持久化，刷新不丢失）或填入网络壁纸链接；
  - 支持微调遮罩暗度、壁纸柔焦、胶片颗粒感、动态开关与 3 种时钟排版风格。
- **禅意纯享与灵感便签**：
  - 按 `Z` 进入禅意纯享模式，隐藏一切交互元素，只留时间与光影；
  - 按 `M` 呼出灵感便签草稿箱，支持一键把长提示词填入上方 AI 指令栏。
- **模型排行榜（伯克利 LMArena 直览 + 权威榜单导航）**：
  - 点击右上角「模型榜」或按 `L` 键呼出侧边抽屉，直接查看 **UC Berkeley · LMArena** 综合对话、代码开发、Agent 任务、视觉多模态、文生图五大榜单排名，支持关键词搜索与「仅开源」筛选；
  - 点击榜单中对应厂商的模型，可一键将顶部指令栏切换到该厂商入口直接体验；
  - 配合内置 GitHub Actions（`.github/workflows/sync-leaderboard.yml`）每天定时从官方 HuggingFace 数据集自动同步最新榜单，无需手动维护；
  - 下方聚合 Artificial Analysis、SWE-bench、LiveBench、OpenRouter Rankings、HuggingFace Open LLM、SuperCLUE、Scale SEAL、Aider Polyglot 等 8 个权威模型榜单快捷跳转。
- **零追踪 & 一键备份**：无任何后端、无广告、无埋点统计；快捷坞、历史记录与所有偏好均保存在浏览器本地，支持 JSON 一键导出/导入迁移。

## 键盘快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `/` | 任意位置快速聚焦 AI 指令栏 |
| `Tab` / `Shift + Tab` | 在指令栏中顺/逆序切换 AI 入口 |
| `Enter` | 向当前选中的 AI 发起提问（空输入则直达首页） |
| `Shift + Enter` | **多模型同问**：同时发送到所有勾选的 AI |
| `/别名 + 空格 + 问题` | 单次指定模型提问（例如 `/p 量子计算最新进展`） |
| `Alt + W` | 切换下一幅自然光影场景 |
| `L` | 打开 / 收起 AI 模型排行榜抽屉 |
| `Z` | 开启 / 退出禅意纯享模式 |
| `M` | 打开 / 收起灵感便签草稿箱 |
| `Esc` | 关闭当前浮层、抽屉或退出禅意模式 |

## 内置入口与斜杠别名

| 入口 | 斜杠别名 | 提问直达方式 |
| :--- | :---: | :--- |
| Claude | `/c` | URL 自动带入问题 |
| ChatGPT | `/g` | URL 自动带入问题 |
| Perplexity | `/p` | URL 自动带入问题 |
| DeepSeek | `/d` | 自动复制问题并打开 |
| Kimi | `/k` | 自动复制问题并打开 |
| Gemini | `/m` | 自动复制问题并打开 |
| Grok | `/x` | URL 自动带入问题 |
| 豆包 | `/db` | 自动复制问题并打开 |
| Google | `/s` | URL 直接搜索 |
| Bing | `/b` | URL 直接搜索 |

## 快速开始

### 1. 本地直接使用
下载或克隆本项目后，保持目录结构不变，直接用浏览器打开 `index.html`，并将其路径设为浏览器启动页/主页即可。

### 2. 部署到 GitHub Pages（推荐）
1. 在 GitHub 上新建一个公开仓库并推送本项目文件。
2. 进入仓库的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 中选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`，点击 **Save**。
4. 约 1 分钟后即可通过 `https://<你的用户名>.github.io/<仓库名>/` 访问，将该地址设为浏览器主页即可在多设备使用。

> 同样支持零配置一键部署至 **Cloudflare Pages** 或 **Vercel**。

## 目录结构

```text
.
├── .github/workflows/
│   └── sync-leaderboard.yml  # 每日定时同步伯克利 LMArena 榜单的 GitHub Action
├── data/
│   └── leaderboard.json      # 自动同步的最新 LMArena 排行榜 JSON 数据
├── scripts/
│   └── sync_leaderboard.py   # 零依赖 Python 同步脚本（直连官方数据集）
├── index.html                # 页面主结构
├── styles/
│   └── main.css              # 玻璃拟态视觉样式、时钟排版与响应式布局
├── js/
│   ├── store.js              # localStorage 配置管理与 IndexedDB 本地壁纸持久化
│   ├── scenes.js             # 6 套离线 Canvas 2D 自然光影动态壁纸引擎
│   ├── engines.js            # AI 聚合入口与快捷 Prompt 模板定义
│   ├── leaderboard-data.js   # 本地打开时的内置榜单快照（同步脚本自动生成）
│   ├── leaderboard.js        # 伯克利 LMArena 榜单展示与其他权威榜单导航
│   └── app.js                # 指令路由、多模型同问、快捷坞与快捷键交互
├── LICENSE             # MIT 开源许可证
└── README.md
```

## 隐私说明

本项目为纯前端静态页面：
- 不会收集、上传任何搜索词、便签、书签或壁纸数据；
- 所有个人配置保存在浏览器 `localStorage`，本地上传的高清壁纸保存在浏览器 `IndexedDB`；
- 书签图标通过 Google Favicon 服务按域名加载，离线时会自动回退为简洁文字徽标。

## 开源协议

基于 [MIT License](LICENSE) 开源，欢迎自由使用、修改与二次创作。
