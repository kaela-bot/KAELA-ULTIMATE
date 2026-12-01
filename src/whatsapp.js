const makeWASocket = require('@whiskeysockets/baileys').default;

const {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');

const pino = require('pino');

const {
  handleParticipantsUpdate
} = require('./welcome');

let sock = null;
let latestQR = null;
let connectionState = 'disconnected';
let reconnecting = false;

async function startWhatsApp(onState = () => {}) {
  if (reconnecting) return;

  reconnecting = true;

  try {
    const { state, saveCreds } =
      await useMultiFileAuthState('auth');

    const { version } =
      await fetchLatestBaileysVersion();

    sock = makeWASocket({
      version,
      auth: state,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: false,
      browser: ['KAELA Ultimate', 'Chrome', '1.0.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async ({
      connection,
      lastDisconnect,
      qr
    }) => {
      if (qr) latestQR = qr;

      if (connection) {
        connectionState = connection;
        onState({ connection, qr: latestQR });
      }

      if (connection === 'open') {
        latestQR = null;
        reconnecting = false;
      }

      if (connection === 'close') {
        reconnecting = false;

        const code =
          lastDisconnect?.error?.output?.statusCode;

        if (code !== DisconnectReason.loggedOut) {
          setTimeout(() => {
            startWhatsApp(onState);
          }, 5000);
        } else {
          connectionState = 'loggedOut';
          onState({ connection: connectionState });
        }
      }
    });

    sock.ev.on('group-participants.update', update => {
      handleParticipantsUpdate(sock, update)
        .catch(err => console.error('[GROUP EVENT]', err));
    });

  } catch (err) {
    reconnecting = false;
    connectionState = 'error';

    console.error('[WHATSAPP]', err);

    onState({
      connection: connectionState,
      error: err.message
    });
  }
}

function getWhatsAppStatus() {
  return {
    connection: connectionState,
    qr: latestQR
  };
}

module.exports = {
  startWhatsApp,
  getWhatsAppStatus
};
