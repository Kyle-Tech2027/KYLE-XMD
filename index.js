
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (text) => new Promise((resolve) => rl.question(text, resolve));

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    auth: state,
    printQRInTerminal: false,
    browser: ['KYLE-XMD', 'Chrome', '1.0.0']
  });

  if (!sock.authState.creds.registered) {
    let number = process.env.PHONE_NUMBER;
    if (!number) {
      number = await question('Ingiza namba ya WhatsApp (mfano 2557XXXXXXXX): ');
    }
    number = number.replace(/[^0-9]/g, '');

    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(number);
        console.log('\n==============================');
        console.log('PAIRING CODE YAKO:', code);
        console.log('WhatsApp > Linked Devices > Link with phone number');
        console.log('==============================\n');
      } catch (e) {
        console.log('Imeshindwa kupata pairing code:', e.message);
      }
    }, 3000);
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      console.log('✅ KYLE-XMD imeunganishwa!');
    }
    if (connection === 'close') {
      const status = lastDisconnect?.error?.output?.statusCode;
      console.log('❌ Connection imefungwa:', status);
      if (status !== DisconnectReason.loggedOut) startBot();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      '';

    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: msg });

    if (text === '.ping') {
      await reply('🏓 Pong! KYLE-XMD iko online.');
    }

    if (text === '.alive') {
      await reply('💫 *KYLE-XMD* iko hai na inafanya kazi!');
    }

    if (text === '.owner') {
      await reply('👑 *Owner:* Kyle-Tech2027\n📸 Instagram: @kyle_boy069');
    }

    if (text === '.menu') {
      await reply(
        '💫 *KYLE-XMD MENU* 💫\n\n' +
        '• .ping\n' +
        '• .alive\n' +
        '• .owner\n' +
        '• .menu\n\n' +
        'Developed by Kyle-Tech2027'
      );
    }
  });
}

startBot();
