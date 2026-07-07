<div align="center">
  <h1>🪄 Create Planet (创作星球)</h1>
  <p>一个专为儿童打造的 AI 魔法画板与中英双语故事编织机</p>

  ![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat&logo=next.js)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind-V4-38B2AC?style=flat&logo=tailwind-css)
  ![Tencent Cloud](https://img.shields.io/badge/Tencent_Cloud-Hunyuan-00A4FF?style=flat&logo=tencent-qq)
  ![SiliconFlow](https://img.shields.io/badge/SiliconFlow-Qwen2.5-FF69B4?style=flat)
  ![License](https://img.shields.io/badge/License-Private-red?style=flat)
</div>

---

## 🌟 核心功能 (Features)

**Create Planet** 是 AIMAKE 产品宇宙中的第一颗星球，旨在通过顶级的大模型能力，将儿童杂乱的线稿转化为世界级的插图，并自动配上温馨的睡前童话。

- 🎨 **魔法画板 (Magic Canvas)**：支持多端响应式的 HTML5 涂鸦板，搭载 Perfect Freehand 压感笔锋算法。
- 🪄 **线稿生图引擎 (Sketch-to-Image)**：底层接入腾讯云混元大模型，一键将简笔画转化为迪士尼 3D / 吉卜力风格的高清大片。
- 📖 **故事编织机 (Story Weaver)**：接入硅基流动 (Qwen2.5-7B) 模型，自动根据画作生成中英双语睡前童话。
- 📇 **闪卡锻造炉 (Flashcard Forge)**：一键输入主题，通过 AI 自动拆解生成带拼音、双语例句的高清学习知识闪卡。
- 🖨️ **轻量级原生打印导出 (Local PDF Export)**：摒弃沉重的服务端渲染引擎，直接调用现代浏览器原生的 PDF 打印能力，实现真正的 0 后端消耗、秒级导出。
- 💾 **本地优先架构 (Local-First Portfolio)**：接入 IndexedDB (localforage)，自动将用户的创作历程、画作图层保存在本地，支持“随时重载、二次叠画”，极度保护儿童隐私。

## 🛠️ 技术栈 (Tech Stack)

- **前端框架**: Next.js 15 (App Router), React 19
- **样式引擎**: Tailwind CSS v4 (Glassmorphism 毛玻璃设计规范)
- **渲染引擎**: Playwright Core + Sparticuz Chromium (Serverless PDF 生成)
- **存储引擎**: 腾讯云 COS (云端大图) + localforage (本地 IndexedDB)
- **大语言模型**: 硅基流动 SiliconFlow (Qwen2.5-7B-Instruct)
- **部署方案**: Vercel (Serverless Functions)

## 🚀 本地运行 (Getting Started)

### 1. 克隆项目与安装依赖

```bash
git clone https://github.com/chicogong/create-planet.git
cd create-planet
npm install
```

### 2. 配置环境变量

在项目根目录创建一个 `.env.local` 文件，并填入以下服务商的 API 密钥：

```env
# 腾讯云配置 (用于混元大模型与 COS)
TENCENT_SECRET_ID=你的腾讯云_SecretId
TENCENT_SECRET_KEY=你的腾讯云_SecretKey
TENCENT_COS_BUCKET=你的_COS_Bucket_名称

# 硅基流动配置 (用于故事编织机)
SILICONFLOW_API_KEY=你的_SiliconFlow_API_Key
SILICONFLOW_API_URL=https://api.siliconflow.cn/v1
```

### 3. 启动开发服务器

```bash
npm run dev
```
打开浏览器访问 [http://localhost:3000](http://localhost:3000) 即可进入魔法星球。

## 🗺️ 未来迭代路线图 (Roadmap)

- [x] **Phase 1**: 基础 UI 与 Canvas 画板搭建
- [x] **Phase 2**: 接入腾讯云线稿生图 API 与 COS 存储上传
- [x] **Phase 3**: 接入硅基流动大模型生成中英双语童话
- [x] **Phase 4**: 开发“知识闪卡锻造炉”，切入硬核教育场景
- [x] **Phase 5**: 搭建基于 Playwright 无头浏览器的高清 PDF 导出引擎
- [x] **Phase 6**: 构建基于 IndexedDB 的 Local-First 历史作品集
- [ ] **Phase 7**: 接入商业化逻辑与扫码导出付费机制
- [ ] **Phase 8**: 接入 AI 语音合成 (TTS)，实现双语绘本的自动伴读功能

## 📜 许可证协议 (License)

本项目归属 AIMAKE 团队所有。遵循 "No Ads · No Login · Local First · Privacy First" 的产品准则。
