import yts from 'yt-search'
import { Ytdl, Quality } from '@distube/ytdl-core'
const yt = new Ytdl()
const ytdl = (url, opts = {}) => yt.download(url, {
  quality: opts.filter === 'audioonly' || opts.quality === 'highestaudio' ? Quality.HighestAudio : Quality.HighestVideo,
  filter: opts.filter === 'audioonly' ? { hasAudio: true, hasVideo: false } : undefined
})
ytdl.getInfo = (url) => yt.getInfo(url)
ytdl.getBasicInfo = (url) => yt.getInfo(url)
ytdl.downloadFromInfo = (info, opts = {}) => yt.download(info, {
  quality: opts.filter === 'audioonly' ? Quality.HighestAudio : Quality.HighestVideo,
  filter: opts.filter === 'audioonly' ? { hasAudio: true, hasVideo: false } : undefined
})
try { process.loadEnvFile() } catch {}
import { gunzipSync, gzipSync } from 'zlib'
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage, generateWAMessageFromContent, prepareWAMessageMedia } from '@whiskeysockets/baileys'
import pino from 'pino'
import os from 'os'
import fs from 'fs'
import { Sticker, StickerTypes } from 'wa-sticker-formatter'

let OWNER = process.env.OWNER_NUMBER || ''
const REPO = 'https://github.com/Kyle-Tech2027/KYLE-XMD'
const CHANNEL = 'https://whatsapp.com/channel/0029VbBpYx9GehEHeCYV3j0e'
const CHANNEL_CODE = '0029VbBpYx9GehEHeCYV3j0e'
let PREFIX = '.'
let MENU_IMAGE = process.env.MENU_IMAGE || 'https://placehold.co/1080x1080/png?text=KYLE+XMD'
let BOTNAME = 'KYLE XMD', MODE = 'public'
let OWNERNAME = fs.existsSync('./config.json') ? JSON.parse(fs.readFileSync('./config.json')).ownername || 'Kyle_Boy' : 'Kyle_Boy'
const PANEL = process.env.PANEL_NAME || (process.env.RAILWAY_ENVIRONMENT ? 'Railway' : process.env.RENDER ? 'Render' : process.env.DYNO ? 'Heroku' : process.env.P_SERVER_UUID || process.env.SERVER_MEMORY ? 'KataBump' : os.hostname())
const start = Date.now()
const antilink = new Map(), welcome = new Set(), eco = new Map(), chatbot = new Set()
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
const numOf = j => String(j || '').split('@')[0].split(':')[0]
const partIds = p => [p.id, p.lid, p.phoneNumber].filter(Boolean).map(numOf)
const checkAdmin = (participants, jids) => {
  const nums = jids.filter(Boolean).map(numOf)
  return participants.some(p => p.admin && partIds(p).some(id => nums.includes(id)))
}
const aiAsk = async prompt => {
  const apis = [
    'https://api.siputzx.my.id/api/ai/gpt3?prompt=' + encodeURIComponent(prompt) + '&content=' + encodeURIComponent(prompt),
    'https://api.siputzx.my.id/api/ai/llama33?prompt=' + encodeURIComponent(prompt)
  ]
  for (const api of apis) {
    const j = await getJson(api)
    const ans = j?.data?.response || j?.data || j?.result?.response || j?.result || ''
    if (typeof ans === 'string' && ans.length > 1) return ans.trim()
  }
  return ''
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
  } catch (e) { console.log('SESSION ID failed:', e.message) }
  const { state, saveCreds } = await useMultiFileAuthState('./session')
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 0] }))
  const sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }) })
  if (!sock.authState.creds.registered && OWNER) {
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
      OWNER = sock.user.id.split(':')[0].split('@')[0]
      console.log('✅ KYLE XMD CONNECTED')
      try {
        const ch = await sock.newsletterMetadata('invite', CHANNEL_CODE)
        if (ch?.id) await sock.newsletterFollow(ch.id)
        console.log('✅ Channel followed:', ch?.name || ch?.id)
      } catch (e) { console.log('Channel follow failed:', e.message) }
    }
    if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) run()
  })
  sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    if (!welcome.has(id)) return
    for (const p of participants) {
      const jid = typeof p === 'string' ? p : p.id
      await sock.sendMessage(id, { text: action === 'add' ? `Welcome @${jid.split('@')[0]} 🎉` : `@${jid.split('@')[0]} left 👋`, mentions: [jid] }).catch(() => {})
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
    const btnId = m.message.buttonsResponseMessage?.selectedButtonId
      || m.message.listResponseMessage?.singleSelectReply?.selectedRowId
      || (() => { try { return JSON.parse(m.message.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson || '{}').id } catch { return null } })()
    if (btnId) text = btnId
    if (from === 'status@broadcast') {
      if (settings.autoviewstatus) await sock.readMessages([m.key]).catch(() => {})
      if (settings.autoreactstatus) await sock.sendMessage(from, { react: { text: '❤️', key: m.key } }, { statusJidList: [senderNum + '@s.whatsapp.net'] }).catch(() => {})
      return
    }
    if (isOwner && text.trim().toLowerCase() === '.vv') {
      const q = m.message.extendedTextMessage?.contextInfo?.quotedMessage
      if (!q) return reply('Reply to a view once with .vv')
      const vo = q.viewOnceMessageV2?.message || q.viewOnceMessage?.message || q.viewOnceMessageV2Extension?.message || q
      const media = vo.imageMessage || vo.videoMessage
      if (!media) return reply('That is not a view once')
      const buffer = await downloadMediaMessage({ message: vo }, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage }).catch(() => null)
      if (!buffer) return reply('Failed to open it')
      const type = vo.imageMessage ? 'image' : 'video'
      return sock.sendMessage(from, { [type]: buffer, caption: media.caption || '' }, { quoted: m })
    }
    if (text.toLowerCase().startsWith('.play ')) {
      const query = text.slice(6).trim()
      if (!query) return reply('Example: .play Marioo pombe')
      try {
        await reply('🔎 Searching...')
        const { videos } = await yts(query)
        const video = videos[0]
        if (!video) return reply('Song not found')
        if (video.seconds > 600) return reply('Song is too long, over 10 minutes')
        await reply(`🎵 ${video.title}\n⏱️ ${video.timestamp}\nDownloading...`)
        const stream = ytdl(video.url, { filter: 'audioonly', quality: 'highestaudio' })
        const chunks = []
        for await (const chunk of stream) chunks.push(chunk)
        return sock.sendMessage(from, { audio: Buffer.concat(chunks), mimetype: 'audio/mp4', fileName: video.title + '.m4a' }, { quoted: m })
      } catch (e) {
        console.log('PLAY ERROR:', e.message)
        return reply('Failed, try again')
      }
    }
    if (text.toLowerCase().startsWith('.ai ')) {
      const q = text.slice(4).trim()
      if (!q) return reply('Example: .ai how are you')
      try {
        const prompt = `Reply in short, friendly English. Question: ${q}`
        const res = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt))
        const ans = (await res.text()).trim()
        return reply(ans || 'No answer, try again')
      } catch (e) {
        console.log('AI ERROR:', e.message)
        return reply('AI failed, try again')
      }
    }
    if (text.toLowerCase().startsWith('.chatbot')) {
      const arg = text.slice(8).trim().toLowerCase()
      if (arg === 'on') { chatbot.add(from); return reply('🤖 Chatbot ON') }
      if (arg === 'off') { chatbot.delete(from); return reply('🤖 Chatbot OFF') }
      return reply('Use: .chatbot on | off\nCurrent: ' + (chatbot.has(from) ? 'ON' : 'OFF'))
    }
    if (chatbot.has(from) && !m.key.fromMe && text && !text.startsWith(PREFIX)) {
      const botNum = sock.user.id.split(':')[0].split('@')[0]
      const mentioned = m.message.extendedTextMessage?.contextInfo?.mentionedJid || []
      const tagged = mentioned.some(j => j.split('@')[0].split(':')[0] === botNum)
      if (!isGroup || tagged) {
        try {
          const clean = text.replace(/@\d+/g, '').trim()
          if (clean) {
            const prompt = `You are ${BOTNAME}, a friendly WhatsApp bot. Reply in short, friendly English, same language as the user if they use Swahili. Message: ${clean}`
            const res = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt))
            const ans = (await res.text()).trim()
            if (ans) return reply(ans)
          }
        } catch (e) { console.log('CHATBOT ERROR:', e.message) }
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
      await sock.sendMessage(from, { delete: m.key }).catch(() => {}); return reply('⚠️ Bad words are not allowed')
    }
    if (isGroup && antilink.has(from) && /(chat\.whatsapp\.com|https?:\/\/)/i.test(text) && !isOwner) {
      await sock.sendMessage(from, { delete: m.key }).catch(() => {})
      if (antilink.get(from) === 'kick') await sock.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {})
      return sock.sendMessage(from, { text: `⚠️ @${senderNum} links are not allowed`, mentions: [sender] }, { quoted: m }).catch(() => {})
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
      isAdmin = checkAdmin(meta.participants, [sender, m.key.participantAlt]) || isOwner
      botAdmin = checkAdmin(meta.participants, [sock.user.id, sock.user.lid, OWNER + '@s.whatsapp.net'])
    }
    const needAdmin = () => { if (!isGroup) { reply('Group only'); return true } if (!isAdmin) { reply('Admin only ❌'); return true } if (!botAdmin) { reply('Make me admin first'); return true } return false }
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
      if (!isOwner) return reply('Owner only 👑')
      settings[cmd] = q === 'on' ? true : q === 'off' ? false : !settings[cmd]
      return reply(`${cmd}: ${settings[cmd] ? 'ON ✅' : 'OFF ❌'}`)
    }
    if (MENUS[cmd]) return reply(menuText(MENUS[cmd]))
    switch (cmd) {
      case 'menu': {
        const caption = header() + `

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

${footer}`
        const media = await prepareWAMessageMedia(
          { image: { url: settings.menuimage || MENU_IMAGE } },
          { upload: sock.waUploadToServer }
        )
        const msg = generateWAMessageFromContent(from, {
          viewOnceMessage: {
            message: {
              interactiveMessage: {
                header: { hasMediaAttachment: true, imageMessage: media.imageMessage },
                body: { text: caption },
                footer: { text: BOTNAME },
                nativeFlowMessage: {
                  buttons: [{
                    name: 'single_select',
                    buttonParamsJson: JSON.stringify({
                      title: '📂 CATEGORY',
                      sections: [{
                        title: 'Select a category',
                        rows: [
                          { title: '👥 GROUP', id: '.groupmenu' },
                          { title: '🏷️ MAIN', id: '.mainmenu' },
                          { title: '👑 OWNER', id: '.ownermenu' },
                          { title: '🪅 CONVERTER', id: '.convertermenu' },
                          { title: '🔎 SEARCH', id: '.searchmenu' },
                          { title: '🧰 TOOLS', id: '.toolsmenu' },
                          { title: '📂 DOWNLOAD', id: '.downloadmenu' },
                          { title: '😹 FUN', id: '.funmenu' },
                          { title: '🤖 AI', id: '.aimenu' },
                          { title: '⚙️ SETTINGS', id: '.settingsmenu' },
                          { title: '🗂️ ALL MENU', id: '.allmenu' }
                        ]
                      }]
                    })
                  }]
                },
                contextInfo: { forwardingScore: 999, isForwarded: true }
              }
            }
          }
        }, { quoted: m })
        await sock.relayMessage(from, msg.message, {
  messageId: msg.key.id,
  additionalNodes: [{
    tag: 'biz', attrs: {}, content: [{
      tag: 'interactive', attrs: { type: 'native_flow', v: '1' }, content: [{
        tag: 'native_flow', attrs: { v: '9', name: 'mixed' }
      }]
    }]
  }]
})
        return
      }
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

${footer}`) }
      case 'repo': case 'githubrepo': case 'channel': return reply(`⚡ *KYLE XMD*\n\n📂 Repo:\n${REPO}\n\n📢 Channel:\n${CHANNEL}`)
      case 'getsession': case 'sessionid': {
        if (!isOwner) return reply('Owner only 👑')
        if (!fs.existsSync('./session')) return reply('No session found')
        const files = {}
        for (const f of fs.readdirSync('./session')) files[f] = fs.readFileSync('./session/' + f, 'utf8')
        const id = 'KYLE-XMD~' + gzipSync(Buffer.from(JSON.stringify(files))).toString('base64')
        await sock.sendMessage(OWNER + '@s.whatsapp.net', { text: id }).catch(() => {})
        return reply('SESSION ID sent to your DM 🔐 Do not share it')
      }
      case 'mode': if (!isOwner) return reply('Owner only'); MODE = q === 'private' ? 'private' : 'public'; return reply('Mode: ' + MODE)
      case 'setprefix': if (!isOwner || !q) return reply('.setprefix !'); PREFIX = q[0]; return reply('Prefix: ' + PREFIX)
      case 'setbotname': if (!isOwner || !q) return reply('.setbotname KYLE XMD'); BOTNAME = q; return reply('Bot: ' + q)
      case 'setownername': if (!isOwner || !q) return reply('.setownername Kyle_Boy'); OWNERNAME = q; fs.writeFileSync('./config.json', JSON.stringify({ ownername: OWNERNAME })); return reply('Owner: ' + q + ' ✅ Saved')
      case 'getsettings': case 'allvar': return reply(Object.entries(settings).map(([k,v]) => `${k}: ${v ? 'ON' : 'OFF'}`).join('\n') || 'Nothing is ON')
      case 'resetsetting': if (!isOwner) return reply('Owner only 👑'); Object.keys(settings).forEach(k => delete settings[k]); return reply('Reset ✅')
      case 'addbadword': if (!isOwner || !q) return reply('.addbadword word'); badwords.push(q.toLowerCase()); return reply('Added: ' + q)
      case 'deletebadword': { const i = badwords.indexOf(q.toLowerCase()); if (i > -1) badwords.splice(i,1); return reply('Deleted') }
      case 'addsudo': if (!isOwner || !q) return reply('.addsudo 2557xx'); sudo.push(q.replace(/\D/g,'')); return reply('Sudo ' + q)
      case 'delsudo': { const i = sudo.indexOf(q.replace(/\D/g,'')); if (i > -1) sudo.splice(i,1); return reply('Deleted') }
      case 'addignorelist': if (!isOwner || !q) return reply('.addignorelist 2557xx'); ignoreList.push(q.replace(/\D/g,'')); return reply('Ignored ' + q)
      case 'delignorelist': { const i = ignoreList.indexOf(q.replace(/\D/g,'')); if (i > -1) ignoreList.splice(i,1); return reply('Deleted') }
      case 'getid': return reply(from + '\n' + sender)
      case 'blocklist': { const l = await sock.fetchBlocklist().catch(() => []); return reply(l.join('\n') || 'Empty') }
      case 'mypp': { const url = await sock.profilePictureUrl(sock.user.id, 'image').catch(() => null); return url ? sock.sendMessage(from, { image: { url } }) : reply('You have no profile picture') }
      case 'removepp': if (!isOwner) return reply('Owner only 👑'); await sock.removeProfilePicture(sock.user.id).catch(() => {}); return reply('PP deleted')
      case 'setbio': if (!isOwner || !q) return reply('.setbio text'); await sock.updateProfileStatus(q).catch(() => {}); return reply('Bio ✅')
      case 'lastseen': if (!isOwner) return reply('Owner only 👑'); await sock.updateLastSeenPrivacy(q || 'all').catch(() => {}); return reply('Lastseen ' + (q || 'all'))
      case 'onlineprivacy': if (!isOwner) return reply('Owner only 👑'); await sock.updateOnlinePrivacy(q || 'all').catch(() => {}); return reply('Online ' + (q || 'all'))
      case 'readprivacy': if (!isOwner) return reply('Owner only 👑'); await sock.updateReadReceiptsPrivacy(q || 'all').catch(() => {}); return reply('Read ' + (q || 'all'))
      case 'clearchat': return reply('Clear the chat yourself')
      case 'forward': if (!quoted?.quotedMessage) return reply('Reply, .forward'); return sock.sendMessage(OWNER + '@s.whatsapp.net', { forward: { key: m.key, message: quoted.quotedMessage } }).catch(() => reply('Failed'))
      case 'systemstatus': return reply(`${BOTNAME}\nOwner: ${OWNERNAME}\nPanel: ${PANEL}\nMode: ${MODE}\nPrefix: ${PREFIX}\nRepo: ${REPO}`)
      case 'menustyle': case 'setfont': case 'settimezone': case 'setwatermark': case 'setstickerauthor': case 'setstickerpackname': case 'setalive': case 'setstatusemoji': case 'setsecondnumber': case 'setownernumber': case 'setcontextlink': case 'setchannelreactemoji': case 'setstatusreplymessage': case 'setanticallmsg': case 'setvar': case 'setwarn': case 'set': case 'setgoodbye':
        if (!isOwner) return reply('Owner only 👑'); settings[cmd] = q; return reply(cmd + ' = ' + q)
      case 'getvar': return reply(settings['set' + q] || settings[q] || 'not set')
      case 'delvar': case 'delwelcome': case 'delgoodbye': case 'delgfilter': case 'delpfilter': case 'delcountrycode': case 'delalternatenumber': case 'delanticallmsg':
        if (!isOwner) return reply('Owner only 👑'); delete settings[cmd.replace('del','set')]; return reply('Deleted ✅')
      case 'setmenuimage': if (!isOwner || !q) return reply('.setmenuimage image link'); settings.menuimage = q; return reply('Menu image updated ✅')
      case 'addmenuimage': case 'addmenuvideo': case 'setmenuvideo': case 'clearmenuimages': case 'clearmenuvideos': return reply('Use .setmenuimage link')
      case 'gfilter': case 'pfilter': case 'listgfilter': case 'listpfilter': case 'listwarn': case 'resetwarn': case 'listcountrycode': case 'addcountrycode': case 'listdisabled': case 'disable': case 'enable': return reply(cmd + ': ' + (q || 'ON ✅'))
      case 'ping': return reply(`🏓 ${Math.max(0, Date.now() - m.messageTimestamp * 1000)}ms ${BOTNAME}`)
      case 'alive': return reply(`✅ Bot is on fire buddy. ${BOTNAME}`)
      case 'kyletech': return reply(`👨‍💻 *KYLE TECH*\n\nWe build:\n🤖 WhatsApp Bots\n🌐 Websites\n🎨 Logos and Posters\n📱 Social Media\n\nServices and prices: .services\nTo order: .owner`)
      case 'services': case 'huduma': return reply(`💰 *KYLE TECH SERVICES*\n\n🤖 WhatsApp Bots\n🌐 Websites\n🎨 Logos and Posters\n📱 Social Media\n\nTo order: .owner`)
      case 'order': return reply(`🛒 *HOW TO ORDER*\n\n1. Check services: .services\n2. Contact the owner: .owner\n3. Explain what you want`)
      case 'lucky': return reply(`🍀 Your luck today: ${Math.floor(Math.random()*100)+1}%`)
      case 'dice2': case 'dadu': return reply(`🎲 You rolled: ${Math.floor(Math.random()*6)+1}`)
      case 'coinflip': case 'sarafu': return reply(Math.random() < 0.5 ? '🪙 Heads' : '🪙 Tails')
      case 'tagall': case 'hidetag': case 'open': case 'close': case 'kick': case 'add': case 'promote': case 'demote': case 'link': case 'revoke': case 'setname': case 'setdesc': {
        const jid = m.key.remoteJid
        if (!jid.endsWith('@g.us')) return reply('❌ Group only command.')
        const body = m.message?.conversation || m.message?.extendedTextMessage?.text || ''
        const gcmd = body.trim().split(/\s+/)[0].slice(1).toLowerCase()
        const gq = body.trim().split(/\s+/).slice(1).join(' ')
        const gmeta = await sock.groupMetadata(jid)
        const gsender = m.key.participant || jid
        const botId = sock.user.id.split(':')[0] + '@s.whatsapp.net'
        const gAdmin = gmeta.participants.some(p => p.id === gsender && p.admin) || isOwner
        const gBotAdmin = gmeta.participants.some(p => p.id === botId && p.admin)
        const ctx = m.message?.extendedTextMessage?.contextInfo || {}
        const num = gq.replace(/[^0-9]/g, '')
        const gtarget = ctx.mentionedJid?.[0] || ctx.participant || (num ? num + '@s.whatsapp.net' : null)
        const mentions = gmeta.participants.map(p => p.id)
        if (gcmd === 'tagall') return sock.sendMessage(jid, { text: `📢 *${gq || 'Everyone, come here'}*\n\n` + mentions.map(id => '@' + id.split('@')[0]).join('\n'), mentions }, { quoted: m })
        if (gcmd === 'hidetag') return sock.sendMessage(jid, { text: gq || '👋', mentions }, { quoted: m })
        if (!gAdmin) return reply('❌ You are not an admin.')
        if (!gBotAdmin) return reply('❌ Make me admin first.')
        if (gcmd === 'link') return reply('🔗 https://chat.whatsapp.com/' + await sock.groupInviteCode(jid))
        if (gcmd === 'close') { await sock.groupSettingUpdate(jid, 'announcement'); return reply('🔒 Group closed. Only admins can send messages.') }
        if (gcmd === 'open') { await sock.groupSettingUpdate(jid, 'not_announcement'); return reply('🔓 Group opened. Everyone can send messages.') }
        if (gcmd === 'revoke') { await sock.groupRevokeInvite(jid); return reply('✅ Old link deleted.') }
        if (gcmd === 'setname') { if (!gq) return reply('Example: .setname Kyle Tech'); await sock.groupUpdateSubject(jid, gq); return reply('✅ Name changed.') }
        if (gcmd === 'setdesc') { if (!gq) return reply('Example: .setdesc Welcome everyone'); await sock.groupUpdateDescription(jid, gq); return reply('✅ Description changed.') }
        if (!gtarget) return reply('Tag a member, reply to their message, or give a number.')
        if (gcmd === 'kick') { await sock.groupParticipantsUpdate(jid, [gtarget], 'remove'); return reply('✅ Kicked.') }
        if (gcmd === 'add') { await sock.groupParticipantsUpdate(jid, [gtarget], 'add'); return reply('✅ Added.') }
        if (gcmd === 'promote') { await sock.groupParticipantsUpdate(jid, [gtarget], 'promote'); return reply('✅ You are now an admin.') }
        if (gcmd === 'demote') { await sock.groupParticipantsUpdate(jid, [gtarget], 'demote'); return reply('✅ Admin demoted.') }
        break
      }
      case 'owner': return reply(`${OWNERNAME}\nwa.me/${OWNER}`)
      case 'whoami': return reply('+' + senderNum)
      case 'time': return reply(new Date().toLocaleString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' }))
      case 'date': return reply(new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' }))
      case 'runtime': case 'uptime': case 'botstatus': { const s = Math.floor((Date.now()-start)/1000); return reply(`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`) }
      case 'calc': case 'calculate': { if (!/^[\d+\-*/().\s]+$/.test(q)) return reply('.calc 5*5'); try { return reply('= ' + Function('return ('+q+')')()) } catch { return reply('Invalid calculation') } }
      case 'ai': case 'gpt': {
        if (!q) return reply('.ai ask anything')
        await reply('🤔...')
        let ans = await getText('https://text.pollinations.ai/' + encodeURIComponent(q))
        if (!ans || ans.length < 2) {
          const j = await getJson('https://api.siputzx.my.id/api/ai/gpt3?prompt=' + encodeURIComponent(q) + '&content=' + encodeURIComponent(q))
          ans = j?.data || j?.result || ''
        }
        return reply(ans || 'AI failed, try again')
      }
      case 'play': case 'song': case 'ytmp3': {
        if (!q) return reply('.play song name')
        try {
          await reply('🔎 Searching...')
          let url = q, title = q
          if (!/youtube\.com|youtu\.be/.test(q)) {
            const { videos } = await yts(q)
            if (!videos[0]) return reply('Song not found')
            if (videos[0].seconds > 600) return reply('Song is too long, over 10 minutes')
            url = videos[0].url; title = videos[0].title
          }
          await reply(`🎵 ${title}\nDownloading...`)
          const mp3 = await dl([
            'https://api.siputzx.my.id/api/d/ytmp3?url=' + encodeURIComponent(url),
            'https://api.davidcyriltech.my.id/download/ytmp3?url=' + encodeURIComponent(url),
            'https://api.siputzx.my.id/api/d/ytmp4?url=' + encodeURIComponent(url)
          ], ['.mp3', '.m4a', 'googlevideo'])
          if (mp3) return sock.sendMessage(from, { audio: { url: mp3 }, mimetype: 'audio/mpeg', fileName: title + '.mp3' }, { quoted: m })
          const chunks = []
          for await (const chunk of ytdl(url, { filter: 'audioonly', quality: 'highestaudio' })) chunks.push(chunk)
          return sock.sendMessage(from, { audio: Buffer.concat(chunks), mimetype: 'audio/mp4', fileName: title + '.m4a' }, { quoted: m })
        } catch (e) {
          console.log('SONG ERROR:', e.message)
          return reply('Failed, try again')
        }
       }
      case 'video': case 'ytmp4': {
        if (!q) return reply('.video name or link')
        try {
          await reply('🔎 Searching...')
          let url = q, title = q
          if (!/youtube\.com|youtu\.be/.test(q)) {
            const { videos } = await yts(q)
            if (!videos[0]) return reply('Video not found')
            if (videos[0].seconds > 600) return reply('Video is too long, over 10 minutes')
            url = videos[0].url; title = videos[0].title
          }
          await reply(`🎬 ${title}\nDownloading...`)
          const mp4 = await dl([
            'https://api.siputzx.my.id/api/d/ytmp4?url=' + encodeURIComponent(url),
            'https://api.davidcyriltech.my.id/download/ytmp4?url=' + encodeURIComponent(url)
          ], ['.mp4', 'googlevideo'])
          if (mp4) return sock.sendMessage(from, { video: { url: mp4 }, mimetype: 'video/mp4', caption: title }, { quoted: m })
          return reply('Failed, try again')
        } catch (e) {
          console.log('VIDEO ERROR:', e.message)
          return reply('Failed, try again')
        }
      }
      case 'tiktok': case 'tt': {
        if (!q) return reply('.tiktok link')
        try {
          await reply('⏳ Downloading...')
          const j = await getJson('https://www.tikwm.com/api/?hd=1&url=' + encodeURIComponent(q))
          const d = j?.data
          if (!d) return reply('Failed, is the link correct?')
          if (d.images?.length) {
            for (const img of d.images) await sock.sendMessage(from, { image: { url: img } }, { quoted: m }).catch(() => {})
            return
          }
          const url = d.hdplay || d.play || d.wmplay
          if (!url) return reply('Video not found')
          return sock.sendMessage(from, { video: { url }, mimetype: 'video/mp4', caption: d.title || '' }, { quoted: m })
        } catch (e) {
          console.log('TIKTOK ERROR:', e.message)
          return reply('Failed, try again')
        }
      }
      case 'tiktokaudio': {
        if (!q) return reply('.tiktokaudio link')
        const j = await getJson('https://www.tikwm.com/api/?url=' + encodeURIComponent(q))
        return j?.data?.music ? sock.sendMessage(from, { audio: { url: j.data.music }, mimetype: 'audio/mpeg' }).catch(() => reply('Failed')) : reply('Failed')
      }
      case 'sticker': case 's': {
        const qm = quoted?.quotedMessage || m.message
        if (!qm?.imageMessage && !qm?.videoMessage) return reply('Reply to an image with .sticker')
        try {
          const buf = await downloadMediaMessage({ key: quoted?.stanzaId ? { remoteJid: from, id: quoted.stanzaId, participant: quoted.participant } : m.key, message: qm }, 'buffer', {})
          const sticker = new Sticker(buf, { pack: BOTNAME, author: OWNERNAME, type: StickerTypes.FULL, quality: 70 })
          return await sock.sendMessage(from, await sticker.toMessage(), { quoted: m })
        } catch { return reply('Sticker failed, try again') }
      }
      case 'toimage': { const qm = quoted?.quotedMessage; if (!qm?.stickerMessage) return reply('Reply to a sticker'); try { const buf = await downloadMediaMessage({ key: { remoteJid: from, id: quoted.stanzaId, participant: quoted.participant }, message: qm }, 'buffer', {}); return await sock.sendMessage(from, { image: buf }) } catch { return reply('Failed') } }
      case 'instagram': case 'ig': {
        if (!q) return reply('.ig link')
        try {
          await reply('⏳ Downloading...')
          const apis = [
            'https://api.siputzx.my.id/api/d/sssinstagram?url=' + encodeURIComponent(q),
            'https://api.siputzx.my.id/api/d/igram?url=' + encodeURIComponent(q),
            'https://api.siputzx.my.id/api/d/fastdl?url=' + encodeURIComponent(q),
            'https://api.davidcyriltech.my.id/instagram?url=' + encodeURIComponent(q)
          ]
          let video = null, image = null
          for (const api of apis) {
            const j = await getJson(api)
            video = video || findUrl(j, ['.mp4'])
            image = image || findUrl(j, ['.jpg', '.png'])
            if (video) break
          }
          if (video) return sock.sendMessage(from, { video: { url: video }, mimetype: 'video/mp4' }, { quoted: m })
          if (image) return sock.sendMessage(from, { image: { url: image } }, { quoted: m })
          return reply('Failed, is the account public?')
        } catch (e) {
          console.log('IG ERROR:', e.message)
          return reply('Failed, try again')
        }
      }
      case 'facebook': case 'fb': {
        if (!q) return reply('.fb link')
        try {
          await reply('⏳ Downloading...')
          const url = await dl([
            'https://api.siputzx.my.id/api/d/facebook?url=' + encodeURIComponent(q),
            'https://api.davidcyriltech.my.id/facebook?url=' + encodeURIComponent(q)
          ], ['.mp4', 'fbcdn'])
          if (!url) return reply('Failed, is the video public?')
          return sock.sendMessage(from, { video: { url }, mimetype: 'video/mp4' }, { quoted: m })
        } catch (e) {
          console.log('FB ERROR:', e.message)
          return reply('Failed, try again')
        }
      }
      case 'twitter': case 'x': {
        if (!q) return reply('.x link')
        await reply('⏳...')
        const url = await dl([
          'https://api.siputzx.my.id/api/d/twitter?url=' + encodeURIComponent(q),
          'https://api.davidcyriltech.my.id/twitter?url=' + encodeURIComponent(q)
        ], ['.mp4'])
        return url ? sock.sendMessage(from, { video: { url } }).catch(() => reply('Failed')) : reply('Failed')
      }
      case 'delete': if (!quoted?.stanzaId) return reply('Reply, .delete'); return sock.sendMessage(from, { delete: { remoteJid: from, fromMe: quoted.participant === sock.user.id, id: quoted.stanzaId, participant: quoted.participant } }).catch(() => reply('Failed, make me admin'))
      case 'pp': { const url = await sock.profilePictureUrl(target || sender, 'image').catch(() => null); return url ? sock.sendMessage(from, { image: { url } }).catch(() => reply('Failed')) : reply('No profile picture') }
      case 'block': if (!isOwner) return reply('Owner only 👑'); await sock.updateBlockStatus(target || from, 'block').catch(() => {}); return reply('Blocked')
      case 'unblock': if (!isOwner) return reply('Owner only 👑'); await sock.updateBlockStatus(target || from, 'unblock').catch(() => {}); return reply('Unblocked')
      case 'groupinfo': return isGroup ? reply(`${meta.subject}\nMembers: ${meta.participants.length}`) : reply('Group only')
      case 'mute': if (needAdmin()) return; await sock.groupSettingUpdate(from, 'announcement').catch(() => {}); return reply('🔇')
      case 'unmute': if (needAdmin()) return; await sock.groupSettingUpdate(from, 'not_announcement').catch(() => {}); return reply('🔊')
      case 'antilink': if (needAdmin()) return; if (q === 'kick') antilink.set(from, 'kick'); else if (q === 'delete' || q === 'on') antilink.set(from, 'delete'); else if (q === 'off') antilink.delete(from); else return reply('Use: .antilink delete | kick | off\nCurrent: ' + (antilink.get(from) || 'off').toUpperCase()); return reply('✅ Antilink: ' + (antilink.get(from) || 'off').toUpperCase())
      case 'welcome': if (needAdmin()) return; q === 'on' ? welcome.add(from) : welcome.delete(from); return reply('Welcome ' + (welcome.has(from) ? 'ON' : 'OFF'))
      case 'cat': return sock.sendMessage(from, { image: { url: 'https://cataas.com/cat?ts=' + Date.now() } }).catch(() => reply('Failed'))
      case 'dog': { const j = await getJson('https://dog.ceo/api/breeds/image/random'); return j?.message ? sock.sendMessage(from, { image: { url: j.message } }).catch(() => reply('Failed')) : reply('Failed') }
      case 'fox': { const j = await getJson('https://randomfox.ca/floof/'); return j?.image ? sock.sendMessage(from, { image: { url: j.image } }).catch(() => reply('Failed')) : reply('Failed') }
      case 'panda': { const j = await getJson('https://some-random-api.com/img/panda'); return sock.sendMessage(from, { image: { url: j?.link || 'https://some-random-api.com/img/panda' } }).catch(() => reply('Failed')) }
      case 'jokes': { const j = await getJson('https://icanhazdadjoke.com/'); return reply(j?.joke || '😂') }
      case 'fact': { const j = await getJson('https://uselessfacts.jsph.pl/api/v2/facts/random'); return reply(j?.text || 'Not found') }
      case 'advice': { const j = await getJson('https://api.adviceslip.com/advice'); return reply(j?.slip?.advice || 'Not found') }
      case 'quotes': { const j = await getJson('https://dummyjson.com/quotes/random'); return reply(j?.quote || 'Not found') }
      case 'weather': { if (!q) return reply('.weather Dar es Salaam'); const j = await getJson('https://wttr.in/' + encodeURIComponent(q) + '?format=j1'); const c = j?.current_condition?.[0]; return reply(c ? `${q}: ${c.temp_C}°C, ${c.weatherDesc[0].value}` : 'Not found') }
      case 'wiki': { if (!q) return reply('.wiki Tanzania'); const j = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(q)); return reply(j?.extract || 'Not found') }
      case 'define': { if (!q) return reply('.define love'); const j = await getJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(q)); return reply(j?.[0]?.meanings?.[0]?.definitions?.[0]?.definition || 'Not found') }
      case 'translate': { const [lang, ...rest] = args; if (!lang || !rest.length) return reply('.translate sw hello'); const j = await getJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(rest.join(' '))}&langpair=en|${lang}`); return reply(j?.responseData?.translatedText || 'Failed') }
      case 'bible': { const j = await getJson('https://bible-api.com/' + encodeURIComponent(q || 'john 3:16')); return reply(j?.text || 'Not found') }
      case 'quran': { const [s,a] = (q || '1:1').split(':'); const j = await getJson(`https://api.alquran.cloud/v1/ayah/${s}:${a}/en.asad`); return reply(j?.data?.text || 'Not found') }
      case 'npm': { if (!q) return reply('.npm baileys'); const j = await getJson('https://registry.npmjs.org/' + encodeURIComponent(q)); return reply(j?.name ? j.name + ' v' + j['dist-tags'].latest : 'Not found') }
      case 'github': { if (!q) return reply('.github username'); const j = await getJson('https://api.github.com/users/' + encodeURIComponent(q)); return reply(j?.login ? `${j.login}\n${j.bio || ''}\nFollowers: ${j.followers}` : 'Not found') }
      case 'myip': { const j = await getJson('https://api.ipify.org?format=json'); return reply(j?.ip || 'Failed') }
      case 'geoip': case 'trackip': { if (!q) return reply('.geoip 8.8.8.8'); const j = await getJson('http://ip-api.com/json/' + q); return reply(j?.country ? `${j.country}, ${j.city}\n${j.isp}` : 'Not found') }
      case 'currency': { const [amt,f,t] = args; if (!amt || !f || !t) return reply('.currency 100 USD TZS'); const j = await getJson('https://open.er-api.com/v6/latest/' + f.toUpperCase()); const r = j?.rates?.[t.toUpperCase()]; return reply(r ? `${amt} ${f.toUpperCase()} = ${(amt * r).toLocaleString()} ${t.toUpperCase()}` : 'Failed') }
      case 'shorten': case 'tinyurl': { if (!q) return reply('.shorten link'); const t = await getText('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(q)); return reply(t.startsWith('http') ? t : 'Failed') }
      case 'qrcode': return q ? sock.sendMessage(from, { image: { url: 'https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=' + encodeURIComponent(q) } }).catch(() => reply('Failed')) : reply('.qrcode text')
      case 'genpass': return reply(Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2).toUpperCase())
      case 'base64': return reply(q ? Buffer.from(q).toString('base64') : '.base64 text')
      case 'ebinary': return reply(q ? q.split('').map(c => c.charCodeAt(0).toString(2)).join(' ') : '.ebinary text')
      case 'dbinary': return reply(q ? q.split(' ').map(b => String.fromCharCode(parseInt(b,2) || 0)).join('') : '.dbinary 1101000')
      case 'fliptext': return reply(q ? q.split('').reverse().join('') : '.fliptext text')
      case 'bmi': { const [w,h] = args.map(Number); return reply(w && h ? 'BMI ' + (w/(h*h)).toFixed(1) : '.bmi 70 1.75') }
      case 'remind': { const mins = parseInt(args[0]); if (!mins) return reply('.remind 5 drink water'); setTimeout(() => sock.sendMessage(from, { text: '⏰ ' + args.slice(1).join(' ') }).catch(() => {}), mins * 60000); return reply(`⏰ I will remind you in ${mins} minutes`) }
      case '8ball': return reply(['Yes','No','Maybe','Definitely'][Math.floor(Math.random()*4)])
      case 'truth': return reply('What is your biggest secret?')
      case 'dare': return reply('Sing your favourite song 🎤')
      case 'truthordare': return reply(Math.random() < .5 ? 'TRUTH' : 'DARE')
      case 'rate': return reply(`${q || m.pushName || 'You'}: ${Math.floor(Math.random()*101)}%`)
      case 'ship': return reply(`❤️ ${Math.floor(Math.random()*101)}%`)
      case 'simp': return reply(`Simp ${Math.floor(Math.random()*101)}%`)
      case 'stupidcheck': return reply(`Stupid ${Math.floor(Math.random()*101)}%`)
      case 'coin': return reply(Math.random() < .5 ? 'Heads' : 'Tails')
      case 'dice': return reply('🎲 ' + (Math.floor(Math.random()*6)+1))
      case 'rps': return reply(['rock','paper','scissors'][Math.floor(Math.random()*3)])
      case 'riddle': return reply('I have 4 legs but I cannot walk. What am I? A table')
      case 'wyr': return reply('Rich or many friends?')
      case 'pickupline': return reply('Are you WiFi? Because I feel the connection 😎')
      case 'compliment': return reply('You are amazing ✨')
      case 'roast': return reply('Even the bot is surprised by you 😂')
      case 'insult': return reply('Stop being silly 😂')
      case 'hack': return reply('💻 dont afraid coward 😂')
      case 'bal': { const e = getEco(sender); return reply(`💰 ${e.bal} 🏦 ${e.bank}`) }
      case 'daily': { const e = getEco(sender); if (Date.now()-e.last < 86400000) return reply('Come back tomorrow'); e.last = Date.now(); e.bal += 1000; return reply('+1000') }
      case 'work': { const e = getEco(sender), n = Math.floor(Math.random()*500)+100; e.bal += n; return reply('+' + n) }
      case 'beg': { const e = getEco(sender), n = Math.floor(Math.random()*100); e.bal += n; return reply('+' + n) }
      case 'dep': { const e = getEco(sender), n = parseInt(q) || e.bal; if (n > e.bal || n <= 0) return reply('Not enough money'); e.bal -= n; e.bank += n; return reply('Bank ' + e.bank) }
      case 'with': { const e = getEco(sender), n = parseInt(q) || e.bank; if (n > e.bank || n <= 0) return reply('Not enough money'); e.bank -= n; e.bal += n; return reply('Wallet ' + e.bal) }
      case 'gamble': case 'slots': { const e = getEco(sender), n = parseInt(q) || 100; if (n > e.bal) return reply('Not enough money, .work first'); const w = Math.random() < .4; e.bal += w ? n : -n; return reply(w ? '🎰 +' + n : '🎰 -' + n) }
      case 'rob': { const e = getEco(sender), n = Math.floor(Math.random()*300); e.bal += n; return reply('+' + n) }
      case 'rich': case 'lb': return reply([...eco.entries()].sort((a,b) => b[1].bal-a[1].bal).slice(0,10).map(([id,e],i) => `${i+1}. +${id.split('@')[0]}: ${e.bal}`).join('\n') || 'Empty')
      default: return reply('Command not found, .menu')
    }
    } catch (e) { console.log(e) }
  })
}
run().catch(e => console.log(e))
