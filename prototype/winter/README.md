# 科小喵冬夜界面测试版 0.08-beta.1

从 [GitHub 预发行页](https://github.com/yanm50408-ctrl/haust-campus-hub/releases/tag/ui-preview-0.08-beta.1) 下载安卓 APK 或离线 HTML。安卓测试版使用独立包名 `cn.luoyangcampus.hekehui.uipreview`，可与正式版并存。

五个页面使用示例数据。点首页铃铛进入「资料&信息 → 校园消息」，在「我的」切换深浅色主题。重新加载页面会恢复默认状态。

## 从源码构建

进入 `prototype/winter`，使用 Node.js 24 运行 `npm ci`，再执行 `npm run build` 生成单文件 `index.html`。

构建 APK 还需 JDK 21、Android SDK Platform 36 和 Build Tools 36.0.0。设置 `JAVA_HOME` 和 `ANDROID_HOME` 后运行 `npm run build:android`。首次构建会在 `android/.local/` 生成本机测试签名，后续构建会复用它。
