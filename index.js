import yts from 'yt-search'
import ytdl from '@distube/ytdl-core'
try { process.loadEnvFile() } catch {}
import { gunzipSync } from 'zlib'
import makeWASocket, { downloadingMediaMessage,useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } from '@whiskeysockets/baileys'
import pino from 'pino'
import os from 'os'
import fs from 'fs'
import { Sticker, StickerTypes } from 'wa-sticker-formatter'

const OWNER = '255758640946'
const REPO = 'https://github.com/Kyle-Tech2027/KYLE-XMD'
const CHANNEL = 'https://whatsapp.com/channel/0029VbBpYx9GehEHeCYV3j0e'
const CHANNEL_CODE = '0029VbBpYx9GehEHeCYV3j0e'
let PREFIX = '.'
let BOTNAME = 'KYLE XMD', MODE = 'public'
let OWNERNAME = fs.existsSync('./config.json') ? JSON.parse(fs.readFileSync('./config.json')).ownername || 'Kyle_Boy' : 'Kyle_Boy'
const PANEL = process.env.PANEL_NAME || (process.env.RAILWAY_ENVIRONMENT ? 'Railway' : process.env.RENDER ? 'Render' : process.env.DYNO ? 'Heroku' : process.env.P_SERVER_UUID || process.env.SERVER_MEMORY ? 'KataBump' : os.hostname())
const start = Date.now()
const antilink = new Map(), welcome = new Set(), eco = new Map()
const settings = {}, badwords = [], sudo = [], ignoreList = []
const getEco = id => { if (!eco.has(id)) eco.set(id, { bal: 0, bank: 0, last: 0 }); return eco.get(id) }
const findUrl = (o, exts) => {
  if (!o) return null
  if (typeof o === 'string') return o.startsWith('http') && exts.some(e => o.includes(e)) ? o : null
  for (const v of Object.values(o)) { const r = findUrl(v, exts); if (r) return r }
  return null
}
const getJson = async url => {
  try {
    const t = await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text()
    return JSON.parse(t)
  } catch { return null }
}
const getText = async url => {
  try { return await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text() } catch { return '' }
}
const MENUS = {
  aimenu: ['🤖 AI', 'ai gpt'],
  downloadmenu: ['📂 DOWNLOAD', 'facebook fb ig instagram play song sticker tiktok tiktokaudio toimage tt twitter video x ytmp3 ytmp4'],
  groupmenu: ['👥 GROUP', 'add antilink demote groupinfo hidetag kick link mute promote revoke setdesc setname tagall unmute welcome'],
  searchmenu: ['🔎 SEARCH', 'bible define geoip github npm quran translate weather wiki'],
  funmenu: ['😹 FUN', '8ball advice cat compliment dare dog fact fox hack insult jokes panda pickupline quotes rate roast ship simp stupidcheck truth truthordare wyr'],
  gamesmenu: ['🎮 GAMES', 'coin dice riddle rps'],
  economymenu: ['💰 ECONOMY', 'bal beg daily dep gamble lb rich rob slots with work'],
  toolsmenu: ['🧰 TOOLS', 'base64 bmi calculate currency date dbinary delete ebinary fliptext genpass myip pp qrcode remind runtime shorten time tinyurl trackip vv whoami'],
  settingsmenu: ['⚙️ SETTINGS', 'addbadword addcountrycode addignorelist addmenuimage addmenuvideo addsudo allvar alwaysonline antiaudio antiban antibug anticall antichannelpost anticontact antidelete antideletestatus antidocument antiedit antiforward antigif antigroupcall antiimage antilocation antimessage antipoll antireaction antistatusmention antisticker antivideo antiviewonce antivoice approve autobio autoblock autoreact autoreactchannel autoreactgroupstatus autoreactstatus autoread autorecord autorecordtyping autoreplystatus autosavegroupstatus autosaverepliedstatus autosavestatus autosend autotype autoviewgroupstatus autoviewstatus blocklist chr clearchat clearmenuimages clearmenuvideos consolemessages delalternatenumber delanticallmsg delcountrycode deletebadword delgfilter delgoodbye delignorelist delpfilter delsudo delvar delwelcome disable enable forward getid getsettings getvar gfilter groupaddprivacy groupguard lastseen listcountrycode listdisabled listgfilter listpfilter listwarn mention menustyle mode mute mutelist mypp mystatus onlineprivacy pfilter readprivacy reject removepp resetaza resetsetting resetwarn set setalive setanticallmsg setbio setbotname setchannelreactemoji setcontextlink setfont setgoodbye setmenuimage setmenuvideo setname setownername setownernumber setprefix setsecondnumber setstatusemoji setstatusreplymessage setstickerauthor setstickerpackname settimezone setvar setwarn setwatermark showanticallmsg systemstatus testanticallmsg unblock unmute warmup'],
  ownermenu: ['👑 OWNER', 'alive block botstatus getsession owner ping repo unblock uptime']
}
const section = (title, cmds) =>
  `${title}\n` + cmds.split(' ').map(c => `┃✦│▸ ${PREFIX}${c}`).join('\n')
const menuText = ([title, cmds]) => section(`*${title}*`, cmds)
const header = () => {
  const now = new Date()
  const time = now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' })
  const date = now.toLocaleDateString('en-GB', { timeZone: 'Africa/Dar_es_Salaam', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const total = Object.values(MENUS).reduce((a, [, c]) => a + c.split(' ').length, 0)
  return `╭━━《 *ᴋʏʟᴇ-xᴍᴅ ᴠ3* 》━┈⊷
┃✦╭─────────────┈⊷
┃✦│▸ Total Cmds : *${total}*
┃✦│▸ Time : ${time}
┃✦│▸ Date : ${date}
┃✦│▸ Prefix : *${PREFIX}*
┃✦│▸ Mode : *${MODE}*
┃✦╰─────────────┈⊷
╰━━━━━━━━━━━━━━━━┈⊷`
}
const footer = `_Kyle-Xmd@2027_\n\n> ${REPO}\n${OWNERNAME} - Kyle-Xmd`

async function run() {
  try {
    if (process.env.SESSION_ID && !fs.existsSync('./session/creds.json')) {
      const data = JSON.parse(gunzipSync(Buffer.from(process.env.SESSION_ID.replace('KYLE-XMD~', ''), 'base64')).toString())
      fs.mkdirSync('./session', { recursive: true })
      for (const [file, content] of Object.entries(data)) fs.writeFileSync('./session/' + file, content)
      console.log('✅ SESSION ID loaded')
    }
  } catch (e) { console.log('SESSION ID imeshindikana:', e.message) }
  const { state, saveCreds } = await useMultiFileAuthState('./session')
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 0] }))
  const sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }) })
  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 3000))
    console.log('PAIRING CODE:', await sock.requestPairingCode(OWNER).catch(e => e.message))
  }
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('call', async calls => {
    if (!settings.anticall) return
    for (const c of calls) await sock.rejectCall(c.id, c.from).catch(() => {})
  })
  sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      console.log('✅ KYLE XMD CONNECTED')
      try {
        const ch = await sock.newsletterMetadata('invite', CHANNEL_CODE)
        if (ch?.id) await sock.newsletterFollow(ch.id)
        console.log('✅ Channel followed:', ch?.name || ch?.id)
      } catch (e) { console.log('Channel follow imeshindikana:', e.message) }
    }
    if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) run()
  })
  sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    if (!welcome.has(id)) return
    for (const p of participants) {
      const jid = typeof p === 'string' ? p : p.id
      await sock.sendMessage(id, { text: action === 'add' ? `Karibu @${jid.split('@')[0]} 🎉` : `@${jid.split('@')[0]} ameondoka 👋`, mentions: [jid] }).catch(() => {})
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    try {
    if (type !== 'notify') return
    const m = messages[0]
    if (!m?.message || !m.key?.remoteJid) return
    const from = m.key.remoteJid, isGroup = from.endsWith('@g.us')
    const sender = m.key.participant || from
    const senderNum = sender.split('@')[0].split(':')[0]
    const isOwner = senderNum === OWNER || m.key.fromMe
    let text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || ''
    const reply = t => sock.sendMessage(from, { text: String(t) }, { quoted: m }).catch(() => {})

    if (from === 'status@broadcast') {
      if (settings.autoviewstatus) await sock.readMessages([m.key]).catch(() => {})
      if (settings.autoreactstatus) await sock.sendMessage(from, { react: { text: '❤️', key: m.key } }, { statusJidList: [senderNum + '@s.whatsapp.net'] }).catch(() => {})
      return
    }
      if (isOwner && text.trim().toLowerCase() === '.vv') {
  const q = m.message.extendedTextMessage?.contextInfo?.quotedMessage
  if (!q) return reply('Reply view once na .vv')
  const vo = q.viewOnceMessageV2?.message || q.viewOnceMessage?.message || q.viewOnceMessageV2Extension?.message || q
  const media = vo.imageMessage || vo.videoMessage
  if (!media) return reply('Hiyo siyo view once')
  const buffer = await downloadMediaMessage({ message: vo }, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage }).catch(() => null)
  if (!buffer) return reply('Imeshindwa kuifungua')
  const type = vo.imageMessage ? 'image' : 'video'
  return sock.sendMessage(from, { [type]: buffer, caption: media.caption || '' }, { quoted: m })
    } 
     if (text.toLowerCase().startsWith('.play ')) {
  const query = text.slice(6).trim()
  if (!query) return reply('eg: .play Marioo pombe')
  try {
    await reply('🔎 Searching...')
    const { videos } = await yts(query)
    const video = videos[0]
    if (!video) return reply('Sikupata wimbo huo')
    if (video.seconds > 600) return reply('Wimbo ni mrefu sana, zaidi ya dakika 10')
    await reply(`🎵 ${video.title}\n⏱️ ${video.timestamp}\nInapakua...`)
    const stream = ytdl(video.url, { filter: 'audioonly', quality: 'highestaudio' })
    const chunks = []
    for await (const chunk of stream) chunks.push(chunk)
    return sock.sendMessage(from, { audio: Buffer.concat(chunks), mimetype: 'audio/mp4', fileName: video.title + '.m4a' }, { quoted: m })
  } catch (e) {
    console.log('PLAY ERROR:', e.message)
    return reply('failed, try again')
  }
}
    if (text.toLowerCase().startsWith('.ai ')) {
  const q = text.slice(4).trim()
  if (!q) return reply('Mfano: .ai habari yako')
  try {
    const prompt = `Jibu kwa Kiswahili kifupi na kirafiki. Swali: ${q}`
    const res = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt))
    const ans = (await res.text()).trim()
    return reply(ans || 'Sikupata jibu, jaribu tena')
  } catch (e) {
    console.log('AI ERROR:', e.message)
    return reply('AI imeshindwa, jaribu tena')
  }
}
    if (m.key.fromMe && !text.startsWith(PREFIX)) return
    if (MODE === 'private' && !isOwner && !sudo.includes(senderNum)) return
    if (ignoreList.includes(senderNum)) return
    if (settings.autoread && !m.key.fromMe) await sock.readMessages([m.key]).catch(() => {})
    if (settings.autotype && !m.key.fromMe) await sock.sendPresenceUpdate('composing', from).catch(() => {})
    if (settings.autorecord && !m.key.fromMe) await sock.sendPresenceUpdate('recording', from).catch(() => {})
    if (settings.alwaysonline) await sock.sendPresenceUpdate('available', from).catch(() => {})
    if (settings.autoreact && !m.key.fromMe) await sock.sendMessage(from, { react: { text: '❤️', key: m.key } }).catch(() => {})
    const msgType = Object.keys(m.message)[0]
    const antiMap = { antiaudio:'audioMessage', antidocument:'documentMessage', antiimage:'imageMessage', antilocation:'locationMessage', antisticker:'stickerMessage', antivideo:'videoMessage', antivoice:'audioMessage', anticontact:'contactMessage', antigif:'videoMessage', antipoll:'pollCreationMessage' }
    for (const [k, v] of Object.entries(antiMap)) {
      if (settings[k] && msgType === v && !isOwner) { await sock.sendMessage(from, { delete: m.key }).catch(() => {}); return }
    }
    if (badwords.some(w => text.toLowerCase().includes(w)) && !isOwner) {
      await sock.sendMessage(from, { delete: m.key }).catch(() => {}); return reply('⚠️ Bad word hairuhusiwi')
    }
    if (isGroup && antilink.has(from) && /(chat\.whatsapp\.com|https?:\/\/)/i.test(text) && !isOwner) {
  await sock.sendMessage(from, { delete: m.key }).catch(() => {})
  if (antilink.get(from) === 'kick') await sock.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {})
  return reply(`⚠️ @${senderNum} link are not allowed 🔞`)
    }
    if (!text.startsWith(PREFIX)) return
    const args = text.slice(PREFIX.length).trim().split(/\s+/).filter(Boolean)
    const cmd = (args.shift() || '').toLowerCase(), q = args.join(' ')
    const quoted = m.message.extendedTextMessage?.contextInfo
    const target = quoted?.participant || (quoted?.mentionedJid?.[0]) || (args[0] && /\d{7,}/.test(args[0]) ? args[0].replace(/\D/g, '') + '@s.whatsapp.net' : null)
    let meta = { subject: 'Group', participants: [] }, admins = [], isAdmin = false, botAdmin = false
    if (isGroup) {
      meta = await sock.groupMetadata(from).catch(() => meta) || meta
      admins = meta.participants.filter(p => p.admin).map(p => p.id)
      isAdmin = admins.includes(sender) || isOwner
      botAdmin = admins.some(a => a.split('@')[0].split(':')[0] === OWNER)
    }
    const needAdmin = () => { if (!isGroup) { reply('Group tu'); return true } if (!isAdmin) { reply('Admin tu ❌'); return true } if (!botAdmin) { reply('Nifanye admin kwanza'); return true } return false }
    const ytUrl = async query => {
      if (/youtube\.com|youtu\.be/.test(query)) return query
      const j = await getJson('https://api.siputzx.my.id/api/s/ytsearch?query=' + encodeURIComponent(query))
      return findUrl(j, ['youtube.com/watch', 'youtu.be'])
    }
    const dl = async (apis, exts) => {
      for (const api of apis) {
        const url = findUrl(await getJson(api), exts)
        if (url) return url
      }
      return null
    }

      const settingCmds = ['alwaysonline','antiaudio','antiban','antibug','anticall','antichannelpost','anticontact','antidelete','antideletestatus','antidocument','antiedit','antiforward','antigif','antigroupcall','antiimage','antilocation','antimessage','antipoll','antireaction','antistatusmention','antisticker','antivideo','antiviewonce','antivoice','approve','autobio','autoblock','autoreact','autoreactchannel','autoreactgroupstatus','autoreactstatus','autoread','autorecord','autorecordtyping','autoreplystatus','autosavegroupstatus','autosaverepliedstatus','autosavestatus','autosend','autotype','autoviewgroupstatus','autoviewstatus','chr','consolemessages','groupguard','mention','warmup','reject','mutelist','mystatus','groupaddprivacy','showanticallmsg','testanticallmsg','resetaza']
      if (settingCmds.includes(cmd)) {
        if (!isOwner) return reply('Owner tu 👑')
        settings[cmd] = q === 'on' ? true : q === 'off' ? false : !settings[cmd]
        return reply(`${cmd}: ${settings[cmd] ? 'ON ✅' : 'OFF ❌'}`)
      }
      if (MENUS[cmd]) return reply(menuText(MENUS[cmd]))
      switch (cmd) {
        case 'menu': return reply(header() + `

🗂️ *ALLMENU*

👥 *GROUP*

🏷️ *MAIN*

👑 *OWNER*

🪅 *CONVERTER*

🔎 *SEARCH*

🧰 *TOOLS*

📂 *DOWNLOAD*

😹 *FUN*

🤖 *AI*

⚙️ *SETTINGS*

${footer}`)
        case 'mainmenu': return reply(section('🏷️ *MAIN*', 'menu allmenu ping alive owner runtime'))
        case 'convertermenu': return reply(section('🪅 *CONVERTER*', 'sticker toimage base64 ebinary dbinary fliptext qrcode'))
        case 'allmenu': case 'help': {
          const more = '\u200e'.repeat(400)
          return reply(header() + `
${more}
${section('🗂️ *ALLMENU*', 'menu allmenu ping alive owner runtime')}

${section('👥 *GROUP*', MENUS.groupmenu[1])}

${section('🏷️ *MAIN*', 'menu allmenu ping alive owner runtime')}

${section('👑 *OWNER*', MENUS.ownermenu[1])}

${section('🪅 *CONVERTER*', 'sticker toimage base64 ebinary dbinary fliptext qrcode')}

${section('🔎 *SEARCH*', MENUS.searchmenu[1])}

${section('🧰 *TOOLS*', MENUS.toolsmenu[1])}

${section('📂 *DOWNLOAD*', MENUS.downloadmenu[1])}

${section('😹 *FUN*', MENUS.funmenu[1])}

${section('🤖 *AI*', MENUS.aimenu[1])}

${section('⚙️ *SETTINGS*', MENUS.settingsmenu[1])}

${footer}`)
        }
        case 'repo': case 'githubrepo': case 'channel': return reply(`⚡ *KYLE XMD*\n\n📂 Repo:\n${REPO}\n\n📢 Channel:\n${CHANNEL}`)
        case 'getsession': case 'sessionid': {
          if (!isOwner) return reply('Owner tu 👑')
          if (!fs.existsSync('./session')) return reply('Session haipo')
          const files = {}
          for (const f of fs.readdirSync('./session')) files[f] = fs.readFileSync('./session/' + f, 'utf8')
          const id = 'KYLE-XMD~' + Buffer.from(JSON.stringify(files)).toString('base64')
          await sock.sendMessage(OWNER + '@s.whatsapp.net', { text: id }).catch(() => {})
          return reply('SESSION ID imetumwa DM yako 🔐 Usimpe mtu')
        }
        case 'mode': if (!isOwner) return reply('Owner tu'); MODE = q === 'private' ? 'private' : 'public'; return reply('Mode: ' + MODE)
        case 'setprefix': if (!isOwner || !q) return reply('.setprefix !'); PREFIX = q[0]; return reply('Prefix: ' + PREFIX)
        case 'setbotname': if (!isOwner || !q) return reply('.setbotname KYLE XMD'); BOTNAME = q; return reply('Bot: ' + q)
        case 'setownername': if (!isOwner || !q) return reply('.setownername Kyle_Boy'); OWNERNAME = q; fs.writeFileSync('./config.json', JSON.stringify({ ownername: OWNERNAME })); return reply('Owner: ' + q + ' ✅ Imehifadhiwa')
        case 'getsettings': case 'allvar': return reply(Object.entries(settings).map(([k,v]) => `${k}: ${v ? 'ON' : 'OFF'}`).join('\n') || 'Hakuna ON')
        case 'resetsetting': if (!isOwner) return reply('Owner tu 👑'); Object.keys(settings).forEach(k => delete settings[k]); return reply('Reset ✅')
        case 'addbadword': if (!isOwner || !q) return reply('.addbadword neno'); badwords.push(q.toLowerCase()); return reply('Added: ' + q)
        case 'deletebadword': { const i = badwords.indexOf(q.toLowerCase()); if (i > -1) badwords.splice(i,1); return reply('Deleted') }
        case 'addsudo': if (!isOwner || !q) return reply('.addsudo 2557xx'); sudo.push(q.replace(/\D/g,'')); return reply('Sudo ' + q)
        case 'delsudo': { const i = sudo.indexOf(q.replace(/\D/g,'')); if (i > -1) sudo.splice(i,1); return reply('Deleted') }
        case 'addignorelist': if (!isOwner || !q) return reply('.addignorelist 2557xx'); ignoreList.push(q.replace(/\D/g,'')); return reply('Ignored ' + q)
        case 'delignorelist': { const i = ignoreList.indexOf(q.replace(/\D/g,'')); if (i > -1) ignoreList.splice(i,1); return reply('Deleted') }
        case 'getid': return reply(from + '\n' + sender)
        case 'blocklist': { const l = await sock.fetchBlocklist().catch(() => []); return reply(l.join('\n') || 'Hakuna') }
        case 'mypp': { const url = await sock.profilePictureUrl(sock.user.id, 'image').catch(() => null); return url ? sock.sendMessage(from, { image: { url } }) : reply('Huna pp') }
        case 'removepp': if (!isOwner) return reply('Owner tu 👑'); await sock.removeProfilePicture(sock.user.id).catch(() => {}); return reply('PP deleted')
        case 'setbio': if (!isOwner || !q) return reply('.setbio text'); await sock.updateProfileStatus(q).catch(() => {}); return reply('Bio ✅')
        case 'lastseen': if (!isOwner) return reply('Owner tu 👑'); await sock.updateLastSeenPrivacy(q || 'all').catch(() => {}); return reply('Lastseen ' + (q || 'all'))
        case 'onlineprivacy': if (!isOwner) return reply('Owner tu 👑'); await sock.updateOnlinePrivacy(q || 'all').catch(() => {}); return reply('Online ' + (q || 'all'))
        case 'readprivacy': if (!isOwner) return reply('Owner tu 👑'); await sock.updateReadReceiptsPrivacy(q || 'all').catch(() => {}); return reply('Read ' + (q || 'all'))
        case 'clearchat': return reply('Futa chat mwenyewe')
        case 'forward': if (!quoted?.quotedMessage) return reply('Reply, .forward'); return sock.sendMessage(OWNER + '@s.whatsapp.net', { forward: { key: m.key, message: quoted.quotedMessage } }).catch(() => reply('Imeshindikana'))
        case 'systemstatus': return reply(`${BOTNAME}\nOwner: ${OWNERNAME}\nPanel: ${PANEL}\nMode: ${MODE}\nPrefix: ${PREFIX}\nRepo: ${REPO}`)
        case 'menustyle': case 'setfont': case 'settimezone': case 'setwatermark': case 'setstickerauthor': case 'setstickerpackname': case 'setalive': case 'setstatusemoji': case 'setsecondnumber': case 'setownernumber': case 'setcontextlink': case 'setchannelreactemoji': case 'setstatusreplymessage': case 'setanticallmsg': case 'setvar': case 'setwarn': case 'set': case 'setgoodbye':
          if (!isOwner) return reply('Owner tu 👑'); settings[cmd] = q; return reply(cmd + ' = ' + q)
        case 'getvar': return reply(settings['set' + q] || settings[q] || 'haijawekwa')
        case 'delvar': case 'delwelcome': case 'delgoodbye': case 'delgfilter': case 'delpfilter': case 'delcountrycode': case 'delalternatenumber': case 'delanticallmsg':
          if (!isOwner) return reply('Owner tu 👑'); delete settings[cmd.replace('del','set')]; return reply('Deleted ✅')
        case 'addmenuimage': case 'addmenuvideo': case 'setmenuimage': case 'setmenuvideo': case 'clearmenuimages': case 'clearmenuvideos': return reply('Menu image inakuja 🖼️')
        case 'gfilter': case 'pfilter': case 'listgfilter': case 'listpfilter': case 'listwarn': case 'resetwarn': case 'listcountrycode': case 'addcountrycode': case 'listdisabled': case 'disable': case 'enable': return reply(cmd + ': ' + (q || 'ON ✅'))
        case 'ping': return reply(`🏓 ${Math.max(0, Date.now() - m.messageTimestamp * 1000)}ms` + BOTNAME)
        case 'alive': return reply(`✅ Bot is on fire buddy.` + BOTNAME);
        case 'kyletech': return reply(`👨‍💻 *KYLE TECH*\n\nTunatengeneza:\n🤖 WhatsApp Bot\n🌐 Website\n🎨 Logo na Poster\n📱 Social Media\n\nHuduma na bei: .huduma\nKu-order: .owner`); 
        case 'huduma': return reply(`💰 *HUDUMA ZA KYLE TECH*\n\n🤖 WhatsApp Bot\n🌐 Website\n🎨 Logo na Poster\n📱 Social Media\n\nKu-order: .owner`);
        case 'order': return reply(`🛒 *KU-ORDER*\n\n1. Angalia huduma: .huduma\n2. Wasiliana na owner: .owner\n3. Eleza unachotaka`);
        case 'lucky': return reply(`🍀 Bahati yako leo: ${Math.floor(Math.random()*100)+1}%`);
        case 'dadu': return reply(`🎲 Umepata: ${Math.floor(Math.random()*6)+1}`);
        case 'sarafu': return reply(Math.random() < 0.5 ? '🪙 Kichwa' : '🪙 Mkia');
        case 'tagall': case 'hidetag': case 'open': case 'close': case 'kick': case 'add': case 'promote': case 'demote': case 'link': case 'revoke': case 'setname': case 'setdesc': {
  const jid = m.key.remoteJid;
  if (!jid.endsWith('@g.us')) return reply('❌ Command for group only.');
  const body = m.message?.conversation || m.message?.extendedTextMessage?.text || '';
  const cmd = body.trim().split(/\s+/)[0].slice(1).toLowerCase();
  const q = body.trim().split(/\s+/).slice(1).join(' ');
  const meta = await sock.groupMetadata(jid);
  const sender = m.key.participant || jid;
  const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net';
  const isAdmin = meta.participants.some(p => p.id === sender && p.admin);
  const botAdmin = meta.participants.some(p => p.id === botId && p.admin);
  const ctx = m.message?.extendedTextMessage?.contextInfo || {};
  const num = q.replace(/[^0-9]/g, '');
  const target = ctx.mentionedJid?.[0] || ctx.participant || (num ? num + '@s.whatsapp.net' : null);
  const mentions = meta.participants.map(p => p.id);

  if (cmd === 'tagall') return sock.sendMessage(jid, { text: `📢 *${q || 'Wote mje hapa'}*\n\n` + mentions.map(id => '@' + id.split('@')[0]).join('\n'), mentions }, { quoted: m });
  if (cmd === 'hidetag') return sock.sendMessage(jid, { text: q || '👋', mentions }, { quoted: m });
  if (cmd === 'link') return reply('🔗 https://chat.whatsapp.com/' + await sock.groupInviteCode(jid));

  if (!isAdmin) return reply('❌ Wewe si admin.');
  if (!botAdmin) return reply('❌ Nifanye admin kwanza.');

  if (cmd === 'close') { await sock.groupSettingUpdate(jid, 'announcement'); return reply('🔒 Group imefungwa. Admin tu wanaweza kutuma.'); }
  if (cmd === 'open') { await sock.groupSettingUpdate(jid, 'not_announcement'); return reply('🔓 Group imefunguliwa. Wote wanaweza kutuma.'); }
  if (cmd === 'revoke') { await sock.groupRevokeInvite(jid); return reply('✅ Link ya zamani imefutwa.'); }
  if (cmd === 'setname') { if (!q) return reply('Mfano: .setname Kyle Tech'); await sock.groupUpdateSubject(jid, q); return reply('✅ Jina limebadilishwa.'); }
  if (cmd === 'setdesc') { if (!q) return reply('Mfano: .setdesc Karibuni sana'); await sock.groupUpdateDescription(jid, q); return reply('✅ Maelezo yamebadilishwa.'); }

  if (!target) return reply('tag member, reply text, or number.');
  if (cmd === 'kick') { await sock.groupParticipantsUpdate(jid, [target], 'remove'); return reply('✅ kicked.'); }
  if (cmd === 'add') { await sock.groupParticipantsUpdate(jid, [target], 'add'); return reply('✅ Added.'); }
  if (cmd === 'promote') { await sock.groupParticipantsUpdate(jid, [target], 'promote'); return reply('✅ youre now an admin.'); }
  if (cmd === 'demote') { await sock.groupParticipantsUpdate(jid, [target], 'demote'); return reply('✅ Admin demoted.'); }
  break;
}
        case 'owner': return reply(`${OWNERNAME}\nwa.me/${OWNER}`)
        case 'whoami': return reply('+' + senderNum)
        case 'time': return reply(new Date().toLocaleString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' }))
        case 'date': return reply(new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' }))
        case 'runtime': case 'uptime': case 'botstatus': { const s = Math.floor((Date.now()-start)/1000); return reply(`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`) }
        case 'calc': case 'calculate': { if (!/^[\d+\-*/().\s]+$/.test(q)) return reply('.calc 5*5'); try { return reply('= ' + Function('return ('+q+')')()) } catch { return reply('Hesabu si sahihi') } }
        case 'ai': case 'gpt': {
          if (!q) return reply('.ask anything')
          await reply('🤔...')
          let ans = await getText('https://text.pollinations.ai/' + encodeURIComponent(q))
          if (!ans || ans.length < 2) {
            const j = await getJson('https://api.siputzx.my.id/api/ai/gpt3?prompt=' + encodeURIComponent(q) + '&content=' + encodeURIComponent(q))
            ans = j?.data || j?.result || ''
          }
          return reply(ans || 'AI imeshindikana, jaribu tena')
        }
        case 'play': case 'song': case 'ytmp3': {
          if (!q) return reply('.play jina la wimbo')
          await reply('⏳ searching: ' + q)
          const yt = await ytUrl(q)
          let url = yt && await dl([
            'https://api.siputzx.my.id/api/d/ytmp3?url=' + encodeURIComponent(yt),
            'https://api.davidcyriltech.my.id/download/ytmp3?url=' + encodeURIComponent(yt)
          ], ['.mp3', 'audio'])
          if (!url) url = await dl(['https://api.davidcyriltech.my.id/play?query=' + encodeURIComponent(q)], ['.mp3', 'audio', 'download'])
          return url ? sock.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg' }, { quoted: m }).catch(() => reply('Imeshindikana kutuma')) : reply('Wimbo haukupatikana, jaribu jina lingine')
        }
        case 'video': case 'ytmp4': {
          if (!q) return reply('.video jina au link')
          await reply('⏳...')
          const yt = await ytUrl(q)
          const url = yt && await dl([
            'https://api.siputzx.my.id/api/d/ytmp4?url=' + encodeURIComponent(yt),
            'https://api.davidcyriltech.my.id/download/ytmp4?url=' + encodeURIComponent(yt)
          ], ['.mp4'])
          return url ? sock.sendMessage(from, { video: { url } }, { quoted: m }).catch(() => reply('Imeshindikana kutuma')) : reply('Video haikupatikana')
        }
        case 'tiktok': case 'tt': {
          if (!q) return reply('.tiktok link')
          await reply('⏳...')
          const j = await getJson('https://www.tikwm.com/api/?url=' + encodeURIComponent(q))
          const url = j?.data?.play || await dl(['https://api.siputzx.my.id/api/d/tiktok?url=' + encodeURIComponent(q)], ['.mp4'])
          return url ? sock.sendMessage(from, { video: { url } }, { quoted: m }).catch(() => reply('Imeshindikana kutuma')) : reply('Imeshindikana, link sahihi?')
        }
        case 'tiktokaudio': {
          if (!q) return reply('.tiktokaudio link')
          const j = await getJson('https://www.tikwm.com/api/?url=' + encodeURIComponent(q))
          return j?.data?.music ? sock.sendMessage(from, { audio: { url: j.data.music }, mimetype: 'audio/mpeg' }).catch(() => reply('Imeshindikana')) : reply('Imeshindikana')
        }
        case 'sticker': case 's': {
          const qm = quoted?.quotedMessage || m.message
          if (!qm?.imageMessage && !qm?.videoMessage) return reply('Reply picha, .sticker')
          try {
            const buf = await downloadMediaMessage({ key: quoted?.stanzaId ? { remoteJid: from, id: quoted.stanzaId, participant: quoted.participant } : m.key, message: qm }, 'buffer', {})
            const sticker = new Sticker(buf, { pack: BOTNAME, author: OWNERNAME, type: StickerTypes.FULL, quality: 70 })
            return await sock.sendMessage(from, await sticker.toMessage(), { quoted: m })
          } catch { return reply('Sticker failed, try again') }
        }
        case 'toimage': { const qm = quoted?.quotedMessage; if (!qm?.stickerMessage) return reply('Reply sticker'); try { const buf = await downloadMediaMessage({ key: { remoteJid: from, id: quoted.stanzaId, participant: quoted.participant }, message: qm }, 'buffer', {}); return await sock.sendMessage(from, { image: buf }) } catch { return reply('Imeshindikana') } }
        case 'instagram': case 'ig': {
          if (!q) return reply('.ig link')
          await reply('⏳...')
          const url = await dl([
            'https://api.siputzx.my.id/api/d/igdl?url=' + encodeURIComponent(q),
            'https://api.davidcyriltech.my.id/instagram?url=' + encodeURIComponent(q)
          ], ['.mp4', '.jpg', '.png'])
          if (!url) return reply('Imeshindikana')
          return (url.includes('.mp4') ? sock.sendMessage(from, { video: { url } }) : sock.sendMessage(from, { image: { url } })).catch(() => reply('Imeshindikana kutuma'))
        }
        case 'facebook': case 'fb': {
          if (!q) return reply('.fb link')
          await reply('⏳...')
          const url = await dl([
            'https://api.siputzx.my.id/api/d/fb?url=' + encodeURIComponent(q),
            'https://api.davidcyriltech.my.id/facebook?url=' + encodeURIComponent(q)
          ], ['.mp4'])
          return url ? sock.sendMessage(from, { video: { url } }).catch(() => reply('Imeshindikana')) : reply('Imeshindikana')
        }
        case 'twitter': case 'x': {
          if (!q) return reply('.x link')
          await reply('⏳...')
          const url = await dl([
            'https://api.siputzx.my.id/api/d/twitter?url=' + encodeURIComponent(q),
            'https://api.davidcyriltech.my.id/twitter?url=' + encodeURIComponent(q)
          ], ['.mp4'])
          return url ? sock.sendMessage(from, { video: { url } }).catch(() => reply('Imeshindikana')) : reply('Imeshindikana')
        }
        case 'vv': { const qm = quoted?.quotedMessage, media = qm?.viewOnceMessageV2?.message || qm?.viewOnceMessage?.message || qm; if (!media?.imageMessage && !media?.videoMessage) return reply('Reply view-once'); try { const buf = await downloadMediaMessage({ key: { remoteJid: from, id: quoted.stanzaId, participant: quoted.participant }, message: media }, 'buffer', {}); return await (media.imageMessage ? sock.sendMessage(from, { image: buf }) : sock.sendMessage(from, { video: buf })) } catch { return reply('Imeshindikana') } }
        case 'delete': if (!quoted?.stanzaId) return reply('Reply, .delete'); return sock.sendMessage(from, { delete: { remoteJid: from, fromMe: quoted.participant === sock.user.id, id: quoted.stanzaId, participant: quoted.participant } }).catch(() => reply('Imeshindikana, nifanye admin'))
        case 'pp': { const url = await sock.profilePictureUrl(target || sender, 'image').catch(() => null); return url ? sock.sendMessage(from, { image: { url } }).catch(() => reply('failed')) : reply('Hana pp') }
        case 'block': if (!isOwner) return reply('Owner tu 👑'); await sock.updateBlockStatus(target || from, 'block').catch(() => {}); return reply('Blocked')
        case 'unblock': if (!isOwner) return reply('Owner tu 👑'); await sock.updateBlockStatus(target || from, 'unblock').catch(() => {}); return reply('Unblocked')
        case 'groupinfo': return isGroup ? reply(`${meta.subject}\nMembers: ${meta.participants.length}`) : reply('Group tu')
        case 'tagall': case 'hidetag': { if (!isGroup) return reply('Group tu'); const mentions = meta.participants.map(p => p.id); return sock.sendMessage(from, { text: cmd === 'tagall' ? (q || '📢') + '\n' + mentions.map(x => '@' + x.split('@')[0]).join(' ') : (q || '📢'), mentions }).catch(() => reply('Imeshindikana')) }
        case 'kick': if (needAdmin() || !target) return reply('.kick @mtu'); await sock.groupParticipantsUpdate(from, [target], 'remove').catch(() => {}); return reply('👋')
        case 'add': if (needAdmin() || !target) return reply('.add 2557xx'); await sock.groupParticipantsUpdate(from, [target], 'add').catch(() => {}); return reply('✅')
        case 'promote': if (needAdmin() || !target) return reply('.promote @mtu'); await sock.groupParticipantsUpdate(from, [target], 'promote').catch(() => {}); return reply('👑')
        case 'demote': if (needAdmin() || !target) return reply('.demote @mtu'); await sock.groupParticipantsUpdate(from, [target], 'demote').catch(() => {}); return reply('✅')
        case 'mute': if (needAdmin()) return; await sock.groupSettingUpdate(from, 'announcement').catch(() => {}); return reply('🔇')
        case 'unmute': if (needAdmin()) return; await sock.groupSettingUpdate(from, 'not_announcement').catch(() => {}); return reply('🔊')
        case 'link': if (needAdmin()) return; { const code = await sock.groupInviteCode(from).catch(() => null); return reply(code ? 'https://chat.whatsapp.com/' + code : 'Imeshindikana') }
        case 'revoke': if (needAdmin()) return; await sock.groupRevokeInvite(from).catch(() => {}); return reply('🔄')
        case 'setname': if (isGroup) { if (needAdmin() || !q) return reply('.setname jina'); await sock.groupUpdateSubject(from, q).catch(() => {}); return reply('✅') } if (!isOwner || !q) return reply('.setname jina'); await sock.updateProfileName(q).catch(() => {}); return reply('✅')
        case 'setdesc': if (needAdmin() || !q) return reply('.setdesc maelezo'); await sock.groupUpdateDescription(from, q).catch(() => {}); return reply('✅')
        case 'antilink': if (needAdmin()) return; if (q === 'kick') antilink.set(from, 'kick'); else if (q === 'delete' || q === 'on') antilink.set(from, 'delete'); else if (q === 'off') antilink.delete(from); else return reply('Tumia: .antilink delete | kick | off\nSasa hivi: ' + (antilink.get(from) || 'off').toUpperCase()); return reply('✅ Antilink: ' + (antilink.get(from) || 'off').toUpperCase())
        case 'welcome': if (needAdmin()) return; q === 'on' ? welcome.add(from) : welcome.delete(from); return reply('Welcome ' + (welcome.has(from) ? 'ON' : 'OFF'))
        case 'cat': return sock.sendMessage(from, { image: { url: 'https://cataas.com/cat?ts=' + Date.now() } }).catch(() => reply('Imeshindikana'))
        case 'dog': { const j = await getJson('https://dog.ceo/api/breeds/image/random'); return j?.message ? sock.sendMessage(from, { image: { url: j.message } }).catch(() => reply('Imeshindikana')) : reply('Imeshindikana') }
        case 'fox': { const j = await getJson('https://randomfox.ca/floof/'); return j?.image ? sock.sendMessage(from, { image: { url: j.image } }).catch(() => reply('Imeshindikana')) : reply('Imeshindikana') }
        case 'panda': { const j = await getJson('https://some-random-api.com/img/panda'); return sock.sendMessage(from, { image: { url: j?.link || 'https://some-random-api.com/img/panda' } }).catch(() => reply('Imeshindikana')) }
        case 'jokes': { const j = await getJson('https://icanhazdadjoke.com/'); return reply(j?.joke || '😂') }
        case 'fact': { const j = await getJson('https://uselessfacts.jsph.pl/api/v2/facts/random'); return reply(j?.text || 'Haikupatikana') }
        case 'advice': { const j = await getJson('https://api.adviceslip.com/advice'); return reply(j?.slip?.advice || 'Haikupatikana') }
        case 'quotes': { const j = await getJson('https://dummyjson.com/quotes/random'); return reply(j?.quote || 'Haikupatikana') }
        case 'weather': { if (!q) return reply('.weather Dar es Salaam'); const j = await getJson('https://wttr.in/' + encodeURIComponent(q) + '?format=j1'); const c = j?.current_condition?.[0]; return reply(c ? `${q}: ${c.temp_C}°C, ${c.weatherDesc[0].value}` : 'Haikupatikana') }
        case 'wiki': { if (!q) return reply('.wiki Tanzania'); const j = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(q)); return reply(j?.extract || 'Haikupatikana') }
        case 'define': { if (!q) return reply('.define love'); const j = await getJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(q)); return reply(j?.[0]?.meanings?.[0]?.definitions?.[0]?.definition || 'Haikupatikana') }
        case 'translate': { const [lang, ...rest] = args; if (!lang || !rest.length) return reply('.translate sw hello'); const j = await getJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(rest.join(' '))}&langpair=en|${lang}`); return reply(j?.responseData?.translatedText || 'Imeshindikana') }
        case 'bible': { const j = await getJson('https://bible-api.com/' + encodeURIComponent(q || 'john 3:16')); return reply(j?.text || 'Haikupatikana') }
        case 'quran': { const [s,a] = (q || '1:1').split(':'); const j = await getJson(`https://api.alquran.cloud/v1/ayah/${s}:${a}/en.asad`); return reply(j?.data?.text || 'Haikupatikana') }
        case 'npm': { if (!q) return reply('.npm baileys'); const j = await getJson('https://registry.npmjs.org/' + encodeURIComponent(q)); return reply(j?.name ? j.name + ' v' + j['dist-tags'].latest : 'Haikupatikana') }
        case 'github': { if (!q) return reply('.github username'); const j = await getJson('https://api.github.com/users/' + encodeURIComponent(q)); return reply(j?.login ? `${j.login}\n${j.bio || ''}\nFollowers: ${j.followers}` : 'Haikupatikana') }
        case 'myip': { const j = await getJson('https://api.ipify.org?format=json'); return reply(j?.ip || 'Imeshindikana') }
        case 'geoip': case 'trackip': { if (!q) return reply('.geoip 8.8.8.8'); const j = await getJson('http://ip-api.com/json/' + q); return reply(j?.country ? `${j.country}, ${j.city}\n${j.isp}` : 'Haikupatikana') }
        case 'currency': { const [amt,f,t] = args; if (!amt || !f || !t) return reply('.currency 100 USD TZS'); const j = await getJson('https://open.er-api.com/v6/latest/' + f.toUpperCase()); const r = j?.rates?.[t.toUpperCase()]; return reply(r ? `${amt} ${f.toUpperCase()} = ${(amt * r).toLocaleString()} ${t.toUpperCase()}` : 'Imeshindikana') }
        case 'shorten': case 'tinyurl': { if (!q) return reply('.shorten link'); const t = await getText('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(q)); return reply(t.startsWith('http') ? t : 'Imeshindikana') }
        case 'qrcode': return q ? sock.sendMessage(from, { image: { url: 'https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=' + encodeURIComponent(q) } }).catch(() => reply('Imeshindikana')) : reply('.qrcode text')
        case 'genpass': return reply(Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2).toUpperCase())
        case 'base64': return reply(q ? Buffer.from(q).toString('base64') : '.base64 text')
        case 'ebinary': return reply(q ? q.split('').map(c => c.charCodeAt(0).toString(2)).join(' ') : '.ebinary text')
        case 'dbinary': return reply(q ? q.split(' ').map(b => String.fromCharCode(parseInt(b,2) || 0)).join('') : '.dbinary 1101000')
        case 'fliptext': return reply(q ? q.split('').reverse().join('') : '.fliptext text')
        case 'bmi': { const [w,h] = args.map(Number); return reply(w && h ? 'BMI ' + (w/(h*h)).toFixed(1) : '.bmi 70 1.75') }
        case 'remind': { const mins = parseInt(args[0]); if (!mins) return reply('.remind 5 kunywa maji'); setTimeout(() => sock.sendMessage(from, { text: '⏰ ' + args.slice(1).join(' ') }).catch(() => {}), mins * 60000); return reply(`⏰ Nitakukumbusha baada ya dakika ${mins}`) }
        case '8ball': return reply(['Ndiyo','Hapana','Labda','Hakika'][Math.floor(Math.random()*4)])
        case 'truth': return reply('Siri yako kubwa ni ipi?')
        case 'dare': return reply('Imba wimbo unaoupenda 🎤')
        case 'truthordare': return reply(Math.random() < .5 ? 'TRUTH' : 'DARE')
        case 'rate': return reply(`${q || m.pushName || 'Wewe'}: ${Math.floor(Math.random()*101)}%`)
        case 'ship': return reply(`❤️ ${Math.floor(Math.random()*101)}%`)
        case 'simp': return reply(`Simp ${Math.floor(Math.random()*101)}%`)
        case 'stupidcheck': return reply(`Stupid ${Math.floor(Math.random()*101)}%`)
        case 'coin': return reply(Math.random() < .5 ? 'Heads' : 'Tails')
        case 'dice': return reply('🎲 ' + (Math.floor(Math.random()*6)+1))
        case 'rps': return reply(['rock','paper','scissors'][Math.floor(Math.random()*3)])
        case 'riddle': return reply('Miguu 4 sitembei? Meza')
        case 'wyr': return reply('Tajiri au marafiki wengi?')
        case 'pickupline': return reply('Wewe ni WiFi? 😎')
        case 'compliment': return reply('Wewe ni wa maana ✨')
        case 'roast': return reply('Hata bot inakushangaa 😂')
        case 'insult': return reply('Acha ujinga 😂')
        case 'hack': return reply('💻 Imeshindikana 😂')
        case 'bal': { const e = getEco(sender); return reply(`💰 ${e.bal} 🏦 ${e.bank}`) }
        case 'daily': { const e = getEco(sender); if (Date.now()-e.last < 86400000) return reply('Kesho'); e.last = Date.now(); e.bal += 1000; return reply('+1000') }
        case 'work': { const e = getEco(sender), n = Math.floor(Math.random()*500)+100; e.bal += n; return reply('+' + n) }
        case 'beg': { const e = getEco(sender), n = Math.floor(Math.random()*100); e.bal += n; return reply('+' + n) }
        case 'dep': { const e = getEco(sender), n = parseInt(q) || e.bal; if (n > e.bal || n <= 0) return reply('Huna'); e.bal -= n; e.bank += n; return reply('Bank ' + e.bank) }
        case 'with': { const e = getEco(sender), n = parseInt(q) || e.bank; if (n > e.bank || n <= 0) return reply('Huna'); e.bank -= n; e.bal += n; return reply('Wallet ' + e.bal) }
        case 'gamble': case 'slots': { const e = getEco(sender), n = parseInt(q) || 100; if (n > e.bal) return reply('Huna, .work kwanza'); const w = Math.random() < .4; e.bal += w ? n : -n; return reply(w ? '🎰 +' + n : '🎰 -' + n) }
        case 'rob': { const e = getEco(sender), n = Math.floor(Math.random()*300); e.bal += n; return reply('+' + n) }
        case 'rich': case 'lb': return reply([...eco.entries()].sort((a,b) => b[1].bal-a[1].bal).slice(0,10).map(([id,e],i) => `${i+1}. +${id.split('@')[0]}: ${e.bal}`).join('\n') || 'Hakuna')
        default: return reply('Command haipo, .menu')
      }
    } catch (e) { console.log(e) }
  })
}
run().catch(e => console.log(e))
