// ecosystem.config.js — PM2 config for cPanel deployment
module.exports = {
  apps: [
    {
      name:          'moi-backend-v2',
      script:        'src/app.js',
      instances:     1,
      autorestart:   true,
      watch:         false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'development',
        PORT:     8080,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT:     8080,
      },
      error_file:  'logs/pm2-error.log',
      out_file:    'logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
