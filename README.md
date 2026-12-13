# Create Planet（亲子探索包）

[create.aimake.cc](https://create.aimake.cc) 是 Aimake 当前的核心学习任务工具。家长选择孩子的年龄、练习能力和兴趣主题，即时得到一套约 8 分钟、可打印也可直接玩的亲子任务。

## 当前产品

- 3 个年龄段、3 类能力、5 个兴趣主题。
- 使用经过设计的适龄任务模板即时组合，不依赖模型响应，不收集孩子的输入。
- 4 题互动挑战、即时反馈和非焦虑式家长陪伴提示。
- 完成记录先保存在本域，并通过 `hub.aimake.cc` 同步到 Aimake 首页的家长回看卡。
- Hub 不可用或浏览器禁用存储时，任务本身仍能完整使用。

`src/components/CreatorWorkspace.tsx` 等画板、故事和作品集代码是尚未删除的历史实验，不在当前生产入口中。新功能不要继续建立在这些旧组件上，除非产品决策明确恢复该方向。

## 技术结构

- Next.js 16 / React 19 / Tailwind CSS 4
- `src/components/LearningKitStudio.tsx`：当前产品主流程
- `src/lib/learning-kit.ts`：任务模型与精选内容
- `src/lib/learning-sessions.ts`：版本化完成记录
- `src/lib/aimake-hub-client.ts`：受来源校验和超时保护的共享存储客户端

## 本地开发与验证

```bash
npm install
npm run dev
npm run lint
npm run build
npm run test:e2e
```

本地跨站记录联调还需要在 `3007` 端口启动 `aimake-hub`。

## 产品原则

No Ads · No Login · No Tracking · Local First · Privacy First
