
import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState,
  jidNormalizedUser
} from '@whiskeysockets/baileys';

import { Boom } from '@hapi/boom';
import pino from 'pino';
import 'dotenv/config';

const BOT_NAME = 'KYLE XMD';
const PREFIX = '.';
const OWNER = process.env.OWNER_NUMBER || '';
const BOT_NUMBER = process.env.BOT_NUMBER || '';

let botMode = 'public';

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState('./session');

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    markOnlineOnConnect: false,
    browser: ['KYLE XMD', 'Chrome', '1.0.0']
  });

  sock.ev.on('creds.update', saveCreds);

  if (!state.creds.registered) {
    if (!BOT_NUMBER) {
      console.log('Set BOT_NUMBER in your .env file first.');
      return;
    }

    await sleep(2000);

    const code = await sock.requestPairingCode(BOT_NUMBER);
    console.log('\n================================');
    console.log('       KYLE XMD PAIRING');
    console.log('================================');
    console.log('PAIRING CODE:', code);
    console.log('Open WhatsApp > Linked Devices');
    console.log('Choose Link with phone number');
    console.log('================================\n');
  }

  sock.ev.on('connection.update', async update => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
      console.log('KYLE XMD CONNECTED SUCCESSFULLY!');
    }

    if (connection === 'close') {
      const status = new Boom(lastDisconnect?.error)
        .output?.statusCode;

      if (status !== DisconnectReason.loggedOut) {
        console.log('Connection lost. Reconnecting...');
        startBot();
      } else {
        console.log('Session logged out. Delete session and pair again.');
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;

    for (const msg of messages) {
      try {
        if (!msg.message || msg.key.fromMe) continue;

        const jid = msg.key.remoteJid;
        if (!jid || jid === 'status@broadcast') continue;

        const sender = msg.key.participant || jid;
        const senderNumber = sender.split('@')[0];
        const isOwner = OWNER &&
          senderNumber === OWNER.replace(/\D/g, '');

        if (botMode === 'private' && !isOwner) continue;

        const messageType = Object.keys(msg.message)[0];
        const content = msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          msg.message.imageMessage?.caption ||
          msg.message.videoMessage?.caption || '';

        const text = content.trim();
        if (!text.startsWith(PREFIX)) continue;

        const args = text.slice(PREFIX.length).trim().split(/\s+/);
        const command = (args.shift() || '').toLowerCase();

        const reply = async text =>
          sock.sendMessage(jid, {
            text,
            mentions: [sender]
          }, { quoted: msg });

        switch (command) {

          case 'menu':
          case 'help':
            await reply(`
╭━━━〔 ${BOT_NAME} 〕━━━╮
┃
┃ 👑 Owner: ${OWNER || 'Not set'}
┃ ⚡ Prefix: ${PREFIX}
┃ 🌐 Mode: ${botMode}
┃
┣━━〔 GENERAL 〕
┃ ${PREFIX}menu
┃ ${PREFIX}ping
┃ ${PREFIX}alive
┃ ${PREFIX}owner
┃
┣━━〔 GROUP 〕
┃ ${PREFIX}groupinfo
┃ ${PREFIX}tagall
┃
┣━━〔 OWNER 〕
┃ ${PREFIX}public
┃ ${PREFIX}private
┃ ${PREFIX}restart
┃
╰━━━━━━━━━━━━━━━━━━╯

       POWERED BY KYLE TECH
`);
            break;

          case 'ping':
            await reply('⚡ KYLE XMD is online!');
            break;

          case 'alive':
            await reply(`
╭━━〔 KYLE XMD 〕━━╮
┃ STATUS: ONLINE 🟢
┃ VERSION: 1.0.0
┃ MODE: ${botMode.toUpperCase()}
╰━━━━━━━━━━━━━━━╯
`);
            break;

          case 'owner':
            if (!OWNER) {
              await reply('Owner number is not configured.');
            } else {
              await sock.sendMessage(jid, {
                contacts: {
                  displayName: 'KYLE XMD OWNER',
                  contacts: [{
                    vcard: `BEGIN:VCARD
VERSION:3.0
FN:KYLE XMD OWNER
TEL;type=CELL;type=VOICE;waid=${OWNER.replace(/\D/g, '')}:+${OWNER.replace(/\D/g, '')}
END:VCARD`
                  }]
                }
              }, { quoted: msg });
            }
            break;

          case 'public':
            if (!isOwner) {
              await reply('Owner only command!');
              break;
            }
            botMode = 'public';
            await reply('KYLE XMD is now in PUBLIC mode.');
            break;

          case 'private':
            if (!isOwner) {
              await reply('Owner only command!');
              break;
            }
            botMode = 'private';
            await reply('KYLE XMD is now in PRIVATE mode.');
            break;

          case 'groupinfo':
            if (!jid.endsWith('@g.us')) {
              await reply('This command works in groups only.');
              break;
            }

            const metadata = await sock.groupMetadata(jid);

            await reply(`
╭━━〔 GROUP INFO 〕
┃ Name: ${metadata.subject}
┃ Members: ${metadata.participants.length}
┃ Owner: ${metadata.owner || 'Unknown'}
╰━━━━━━━━━━━━━━
`);
            break;

          case 'tagall':
            if (!jid.endsWith('@g.us')) {
              await reply('Groups only!');
              break;
            }

            const group = await sock.groupMetadata(jid);
            const mentions = group.participants.map(p => p.id);

            await sock.sendMessage(jid, {
              text: '📢 KYLE XMD TAG ALL\n\n' +
                mentions.map(id => '@' + id.split('@')[0]).join('\n'),
              mentions
            }, { quoted: msg });
            break;

          case 'restart':
            if (!isOwner) {
              await reply('Owner only command!');
              break;
            }
            await reply('Restarting KYLE XMD...');
            process.exit(0);
            break;

          default:
            break;
        }

      } catch (error) {
        console.error('Message error:', error);
      }
    }
  });
}

startBot().catch(console.error);
