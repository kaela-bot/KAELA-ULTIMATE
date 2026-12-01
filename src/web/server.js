const express = require('express');
const path = require('path');
const QRCode = require('qrcode');

const config = require('../config');
const { getWhatsAppStatus } = require('../whatsapp');

const {
  readSettings,
  setGroupSettings
} = require('../store');

function createServer() {
  const app = express();

  app.use(express.json());

  app.use((req, res, next) => {
    if (req.path === '/health') return next();

    const expected =
      'Basic ' +
      Buffer.from(
        'kaela:' + config.dashboardPassword
      ).toString('base64');

    if (req.headers.authorization !== expected) {
      res.setHeader(
        'WWW-Authenticate',
        'Basic realm="KAELA Dashboard"'
      );

      return res.status(401).send(
        'Login dashboard KAELA diperlukan'
      );
    }

    next();
  });

  app.use(express.static(
    path.join(process.cwd(), 'public')
  ));

  app.get('/api/status', async (req, res) => {
    const status = getWhatsAppStatus();

    res.json({
      connection: status.connection,
      qrDataUrl: status.qr
        ? await QRCode.toDataURL(status.qr)
        : null,
      groups: Object.keys(
        readSettings().groups || {}
      ).length
    });
  });

  app.get('/api/settings', (req, res) => {
    res.json(readSettings());
  });

  app.post('/api/settings/:groupId', (req, res) => {
    const { welcome, goodbye } = req.body || {};

    const patch = {};

    if (typeof welcome === 'boolean') {
      patch.welcome = welcome;
    }

    if (typeof goodbye === 'boolean') {
      patch.goodbye = goodbye;
    }

    res.json(
      setGroupSettings(req.params.groupId, patch)
    );
  });

  app.get('/health', (req, res) => {
    res.json({ ok: true });
  });

  return app;
}

module.exports = { createServer };
