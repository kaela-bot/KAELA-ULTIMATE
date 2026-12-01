const config = require('./config');

const { createServer } = require('./web/server');

const { startWhatsApp } = require('./whatsapp');

const app = createServer();

app.listen(config.port, config.host, () => {
  console.log(
    `KAELA dashboard berjalan pada ${config.host}:${config.port}`
  );
});

startWhatsApp(({ connection, error }) => {
  console.log(
    '[WHATSAPP]',
    connection || error || 'status berubah'
  );
});
