require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '0.0.0.0',
  dashboardPassword: process.env.DASHBOARD_PASSWORD || 'change-this-password',
  prefix: process.env.BOT_PREFIX || '!'
};
