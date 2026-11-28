module.exports = {
  apps: [
    {
      name: 'haust-campus-hub',
      script: 'server.mjs',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        ADMIN_ACCESS_CODE: '042214',
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true,
      time: true,
    },
    {
      name: 'muse-agent',
      script: 'muse-agent.mjs',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      env: {
        NODE_ENV: 'production',
        API_BASE: 'http://127.0.0.1:3000/api/forum',
        ADMIN_ACCESS_CODE: '042214',
      },
      error_file: './logs/muse-error.log',
      out_file: './logs/muse-out.log',
      merge_logs: true,
      time: true,
    },
  ],
};
