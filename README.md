# 河科汇 · 河南科技大学校园综合信息服务平台

> 聚合河南科技大学校园优质学习资料、学科竞赛组队与官方考务教务通知，打造极简、快速、纯粹的校园数字化服务站。

- **线上正式访问地址**：[https://dynamic-sunburst-79ebcd.netlify.app/](https://dynamic-sunburst-79ebcd.netlify.app/)
- **源码托管仓库**：[https://github.com/yanm50408-ctrl/haust-campus-hub](https://github.com/yanm50408-ctrl/haust-campus-hub)
- **CI/CD 自动化构建**：GitHub `main` 分支触发 Netlify 云端全自动构建发布

---

## 📌 平台核心业务板块

1. **📚 学习资料区 (`src/views/LearningView.tsx`)**
   - 历年期末真题、考前公式速记、高分学霸笔记、各学院专业课复习资料。
   - 支持按校区（开元校区 / 西苑校区）、学科分类、网盘下载方式筛选。
2. **🏆 竞赛项目区 (`src/views/CompetitionView.tsx`)**
   - “互联网+”、“挑战杯”、大学生数学建模竞赛、蓝桥杯全国软件大赛等高含金量赛事。
   - 团队招募功能：招募前端/后端、算法建模、商业计划书负责人，支持校内快速组队。
3. **📢 官网信息发布 (`src/views/OfficialNoticesView.tsx`)**
   - 河南科技大学教务处、学工部、校图书馆最新通知公告实时汇总。
   - 期末考务安排、缓考申请、免修免试、图书馆考前延时闭馆规则直达。

---

## 🔒 站长专属管理权限体系

为保障校园平台纯净，普通师生端完全隐藏管理入口，仅站长拥有全局信息管理与审核权限：

- **普通用户视角**：
  - 顶部导航栏完全无“管理后台”入口，仅展示三大核心服务与搜索、投稿功能。
- **站长进入方式**：
  - **专属直达链接**：在访问地址后追加 `?admin` 参数（如 `https://dynamic-sunburst-79ebcd.netlify.app/?admin`）。
  - **口令验证入口**：在右上方个人中心（陈同学）底部，点击「站长登录」文本，输入站长口令。
  - **默认站长口令**：`042214`（在 `src/hooks/useCampusStore.ts` 与 `netlify/functions/forum.ts` 中集中校验）。
- **后台管理功能**：
  - 审核全校同学投稿的资料与组队信息（一键通过/驳回）。
  - 增删改查通知公告、发布置顶校园快讯。

---

## 🛠️ 技术栈与目录结构

- **前端框架**：React 19 + TypeScript + Vite
- **UI & 样式**：Tailwind CSS + Lucide Icons
- **状态与缓存**：Custom React Hook (`useCampusStore`) + `localStorage` 持久化

```
haust-campus-hub/
├── public/                 # 静态资源
├── src/
│   ├── components/         # 公共组件（Header、SearchModal、PostModal 等）
│   ├── data/               # 校园初始初始数据（mockData.ts）
│   ├── hooks/              # 全局状态管理与权限控制（useCampusStore.ts）
│   ├── views/              # 业务视图页面
│   │   ├── HomeView.tsx            # 首页精简搜索与核心卡片
│   │   ├── LearningView.tsx        # 学习资料区
│   │   ├── CompetitionView.tsx     # 竞赛项目区
│   │   ├── OfficialNoticesView.tsx # 官网信息发布
│   │   ├── AdminView.tsx           # 站长管理后台
│   │   └── UserCenterView.tsx      # 个人中心
│   ├── App.tsx             # 根组件与路由调度
│   └── main.tsx            # 应用挂载入口
├── MUSE_AGENT_GUIDE.md     # 给 Muse / AI 智能管家的操作手册
├── netlify.toml            # Netlify 自动化部署与 SPA 重定向配置
└── package.json            # 依赖与脚本
```

---

## 🚀 自动化部署机制

本项目已接入 **GitHub + Netlify 自动化部署**：
- 只要修改代码并推送至 `main` 分支，Netlify 会自动在云端执行 `npm run build` 并秒级发布到生产环境。
- 无需手动拖拽打包文件夹，无需配置服务器。
