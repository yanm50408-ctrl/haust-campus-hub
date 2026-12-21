import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cn.luoyangcampus.hekehui',
  appName: '河科汇',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
    loggingBehavior: 'none',
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
    },
    LocalNotifications: {
      iconColor: '#007AFF',
    },
    CapacitorUpdater: {
      autoUpdate: false,
    },
  },
};

export default config;
