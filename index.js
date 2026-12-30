import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage, proto, generateWAMessageFromContent, prepareWAMessageMedia } from '@whiskeysockets/baileys'
import pino from 'pino'
import os from 'os'
import fs from 'fs'
import { Sticker, StickerTypes } from 'wa-sticker-formatter'

const OWNER = '255758640946'
const MENU_IMAGE = 'https://files.cypherx.site/f/z6e5jdegj2.jpg'
let PREFIX = '.'
let BOTNAME = 'KYLE XMD', OWNERNAME = 'Kyle_Boy', MODE = 'public'
const PANEL = process.env.PANEL_NAME || (process.env.RAILWAY_ENVIRONMENT ? 'Railway' : process.env.RENDER ? 'Render' : process.env.DYNO ? 'Heroku' : process.env.P_SERVER_UUID || process.env.SERVER_MEMORY ? 'KataBump' : os.hostname())
const start = Date.now()
const antilink = new Set(), welcome = new Set(), eco = new Map()
const settings = {}, badwords = [], sudo = [], ignoreList = []
const getEco = id => { if (!eco.has(id)) eco.set(id, { bal: 0, bank: 0, last: 0 }); return eco.get(id) }
const findUrl = (o, exts) => {
  if (!o) return null
  if (typeof o === 'string') return o.startsWith('http') && exts.some(e => o.includes(e)) ? o : null
  for (const v of Object.values(o)) { const r = findUrl(v, exts); if (r) return r }
  return null
}
const MENUS = {
  aimenu: ['🤖 AI MENU', 'ai gpt'],
  downloadmenu: ['📂 DOWNLOAD MENU', 'facebook fb ig instagram play song sticker tiktok tiktokaudio toimage tt twitter video x ytmp3 ytmp4'],
  groupmenu: ['👥 GROUP MENU', 'add antilink demote groupinfo hidetag kick link mute promote revoke setdesc setname tagall unmute welcome'],
  searchmenu: ['🔎 SEARCH MENU', 'bible define geoip github npm quran translate weather wiki'],
  funmenu: ['😹 FUN MENU', '8ball advice cat compliment dare dog fact fox hack insult jokes panda pickupline quotes rate roast ship simp stupidcheck truth truthordare wyr'],
  gamesmenu: ['🎮 GAMES MENU', 'coin dice riddle rps'],
  economymenu: ['💰 ECONOMY MENU', 'bal beg daily dep gamble lb rich rob slots with work'],
  toolsmenu: ['🧰 TOOLS MENU', 'base64 bmi calculate currency date dbinary delete ebinary fliptext genpass myip pp qrcode remind runtime shorten time tinyurl trackip vv whoami'],
  settingsmenu: ['⚙️ SETTINGS MENU', 'addbadword addcountrycode addignorelist addmenuimage addmenuvideo addsudo allvar alwaysonline antiaudio antiban antibug anticall antichannelpost anticontact antidelete antideletestatus antidocument antiedit antiforward antigif antigroupcall antiimage antilocation antimessage antipoll antireaction antistatusmention antisticker antivideo antiviewonce antivoice approve autobio autoblock autoreact autoreactchannel autoreactgroupstatus autoreactstatus autoread autorecord autorecordtyping autoreplystatus autosavegroupstatus autosaverepliedstatus autosavestatus autosend autotype autoviewgroupstatus autoviewstatus blocklist chr clearchat clearmenuimages clearmenuvideos consolemessages delalternatenumber delanticallmsg delcountrycode deletebadword delgfilter delgoodbye delignorelist delpfilter delsudo delvar delwelcome disable enable forward getid getsettings getvar gfilter groupaddprivacy groupguard lastseen listcountrycode listdisabled listgfilter listpfilter listwarn mention menustyle mode mute mutelist mypp mystatus onlineprivacy pfilter readprivacy reject removepp resetaza resetsetting resetwarn set setalive setanticallmsg setbio setbotname setchannelreactemoji setcontextlink setfont setgoodbye setmenuimage setmenuvideo setname setownername setownernumber setprefix setsecondnumber setstatusemoji setstatusreplymessage setstickerauthor setstickerpackname settimezone setvar setwarn setwatermark showanticallmsg systemstatus testanticallmsg unblock unmute warmup'],
  ownermenu: ['👑 OWNER MENU', 'alive block botstatus getsession owner ping unblock uptime']
}
const menuText = ([title, cmds]) => `┏▣ ◈ *${title}* ◈\n` + cmds.split(' ').map(c => '│➽ ' + c).join('\n') + '\n┗▣'

async function run() {
  if (process.env.SESSION_ID && !fs.existsSync('./session/creds.json')) {
    const data = JSON.parse(Buffer.from(process.env.SESSION_ID.replace('KYLE-XMD~', ''), 'base64').toString())
    fs.mkdirSync('./session', { recursive: true })
    for (const [file, content] of Object.entries(data)) fs.writeFileSync('./session/' + file, content)
    console.log('✅ SESSION ID loaded')
  }
  const { state, saveCreds } = await useMultiFileAuthState('./session')
  const { version } = await fetchLatestBaileysVersion()
  const sock = makeWASocket({ version, auth: state, logger: pino({ level: 'silent' }) })
  if (!sock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 3000))
    console.log('PAIRING CODE:', await sock.requestPairingCode(OWNER))
  }
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('call', async calls => {
    if (!settings.anticall) return
    for (const c of calls) await sock.rejectCall(c.id, c.from).catch(() => {})
  })
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('✅ KYLE XMD CONNECTED')
    if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) run()
  })
  sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    if (!welcome.has(id)) return
    for (const p of participants) {
      const jid = typeof p === 'string' ? p : p.id
      await sock.sendMessage(id, { text: action === 'add' ? `Karibu @${jid.split('@')[0]} 🎉` : `@${jid.split('@')[0]} ameondoka 👋`, mentions: [jid] })
    }
  })

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return
    const m = messages[0]
    if (!m.message) return
    const from = m.key.remoteJid, isGroup = from.endsWith('@g.us')
    const sender = m.key.participant || from
    const senderNum = sender.split('@')[0].split(':')[0]
    const isOwner = senderNum === OWNER || m.key.fromMe
    let text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || ''
    const btn = m.message?.interactiveResponseMessage?.nativeFlowResponseMessage
    if (btn?.paramsJson) { try { text = JSON.parse(btn.paramsJson).id || text } catch {} }
    const reply = t => sock.sendMessage(from, { text: String(t) }, { quoted: m })

    if (m.key.fromMe && !text.startsWith(PREFIX)) return
    if (MODE === 'private' && !isOwner && !sudo.includes(senderNum)) return
    if (ignoreList.includes(senderNum)) return
    if (settings.autoread && !m.key.fromMe) await sock.readMessages([m.key]).catch(() => {})
    if (settings.autotype && !m.key.fromMe) await sock.sendPresenceUpdate('composing', from).catch(() => {})
    if (settings.autorecord && !m.key.fromMe) await sock.sendPresenceUpdate('recording', from).catch(() => {})
    if (settings.alwaysonline) await sock.sendPresenceUpdate('available', from).catch(() => {})
    const msgType = Object.keys(m.message)[0]
    const antiMap = { antiaudio:'audioMessage', antidocument:'documentMessage', antiimage:'imageMessage', antilocation:'locationMessage', antisticker:'stickerMessage', antivideo:'videoMessage', antivoice:'audioMessage', anticontact:'contactMessage' }
    for (const [k, v] of Object.entries(antiMap)) {
      if (settings[k] && msgType === v && !isOwner) { await sock.sendMessage(from, { delete: m.key }).catch(() => {}); return }
    }
    if (badwords.some(w => text.toLowerCase().includes(w)) && !isOwner) {
      await sock.sendMessage(from, { delete: m.key }).catch(() => {}); return reply('⚠️ Bad word hairuhusiwi')
    }
    if (isGroup && antilink.has(from) && /(chat\.whatsapp\.com|https?:\/\/)/i.test(text) && !isOwner) {
      await sock.sendMessage(from, { delete: m.key }).catch(() => {})
      return reply(`⚠️ @${senderNum} link hairuhusiwi`)
    }
    if (!text.startsWith(PREFIX)) return
    const args = text.slice(PREFIX.length).trim().split(/\s+/)
    const cmd = (args.shift() || '').toLowerCase(), q = args.join(' ')
    const quoted = m.message.extendedTextMessage?.contextInfo
    const target = quoted?.participant || (args[0] ? args[0].replace(/\D/g, '') + '@s.whatsapp.net' : null)
    let meta, admins = [], isAdmin = false, botAdmin = false
    if (isGroup) {
      meta = await sock.groupMetadata(from).catch(() => null)
      admins = meta?.participants.filter(p => p.admin).map(p => p.id) || []
      isAdmin = admins.includes(sender) || isOwner
      botAdmin = admins.some(a => a.split('@')[0].split(':')[0] === OWNER)
    }
    const needAdmin = () => { if (!isGroup) { reply('Group tu'); return true } if (!isAdmin) { reply('Admin tu ❌'); return true } if (!botAdmin) { reply('Nifanye admin kwanza'); return true } return false }

    try {
      const settingCmds = ['alwaysonline','antiaudio','antiban','antibug','anticall','antichannelpost','anticontact','antidelete','antideletestatus','antidocument','antiedit','antiforward','antigif','antigroupcall','antiimage','antilocation','antimessage','antipoll','antireaction','antistatusmention','antisticker','antivideo','antiviewonce','antivoice','approve','autobio','autoblock','autoreact','autoreactchannel','autoreactgroupstatus','autoreactstatus','autoread','autorecord','autorecordtyping','autoreplystatus','autosavegroupstatus','autosaverepliedstatus','autosavestatus','autosend','autotype','autoviewgroupstatus','autoviewstatus','chr','consolemessages','groupguard','mention','warmup','reject','mutelist','mystatus','groupaddprivacy','showanticallmsg','testanticallmsg','resetaza']
      if (settingCmds.includes(cmd)) {
        if (!isOwner) return reply('Owner tu 👑')
        settings[cmd] = q === 'on' ? true : q === 'off' ? false : !settings[cmd]
        return reply(`${cmd}: ${settings[cmd] ? 'ON ✅' : 'OFF ❌'}`)
      }
      if (MENUS[cmd]) return reply(menuText(MENUS[cmd]))
      switch (cmd) {
        case 'menu': {
          const now = new Date()
          const time = now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' })
          const date = now.toLocaleDateString('en-GB', { timeZone: 'Africa/Dar_es_Salaam', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
          const total = Object.values(MENUS).reduce((a, [, c]) => a + c.split(' ').length, 0)
          const caption =
`╭━━《 *ᴋʏʟᴇ-xᴍᴅ ᴠ3* 》━┈⊷
┃✦╭─────────────┈⊷
┃✦│▸ Total Cmds : *${total}*
┃✦│▸ Time : ${time}
┃✦│▸ Date : ${date}
┃✦│▸ Prefix : *${PREFIX}*
┃✦│▸ Mode : *${MODE}*
┃✦│▸ Panel : *${PANEL}*
┃✦│▸ Owner : *${OWNERNAME}*
┃✦╰─────────────┈⊷
╰━━━━━━━━━━━━━━━━┈⊷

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

_${BOTNAME}@2027_

${OWNERNAME} - ${BOTNAME}`
          const count = k => MENUS[k][1].split(' ').length
          const rows = [
            { title: '🗂️ ALLMENU', description: 'All commands', id: '.allmenu' },
            { title: '👥 GROUP', description: count('groupmenu') + ' commands', id: '.groupmenu' },
            { title: '🏷️ MAIN', description: '6 commands', id: '.mainmenu' },
            { title: '👑 OWNER', description: count('ownermenu') + ' commands', id: '.ownermenu' },
            { title: '📄 Owner Menu List', description: 'Owner settings buttons', id: '.settingsmenu' },
            { title: '🪅 CONVERTER', description: '7 commands', id: '.convertermenu' },
            { title: '🔎 SEARCH', description: count('searchmenu') + ' commands', id: '.searchmenu' },
            { title: '🧰 TOOLS', description: count('toolsmenu') + ' commands', id: '.toolsmenu' },
            { title: '📂 DOWNLOAD', description: count('downloadmenu') + ' commands', id: '.downloadmenu' },
            { title: '😹 FUN', description: count('funmenu') + ' commands', id: '.funmenu' },
            { title: '🤖 AI', description: count('aimenu') + ' commands', id: '.aimenu' }
          ]
          const media = await prepareWAMessageMedia({ image: { url: MENU_IMAGE } }, { upload: sock.waUploadToServer }).catch(() => null)
          const content = generateWAMessageFromContent(from, {
            viewOnceMessage: { message: { interactiveMessage: proto.Message.InteractiveMessage.create({
              body: proto.Message.InteractiveMessage.Body.create({ text: caption }),
              footer: proto.Message.InteractiveMessage.Footer.create({ text: OWNERNAME + ' - ' + BOTNAME }),
              header: proto.Message.InteractiveMessage.Header.create({
                title: BOTNAME,
                hasMediaAttachment: !!media,
                ...(media ? { imageMessage: media.imageMessage } : {})
              }),
              nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                buttons: [
                  { name: 'single_select', buttonParamsJson: JSON.stringify({ title: '📂 CATEGORY', sections: [{ title: 'Choose a menu', rows }] }) },
                  { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '↩ UPTIME', id: '.uptime' }) },
                  { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '↩ PING', id: '.ping' }) }
                ]
              })
            }) } }
          }, { quoted: m })
          try {
            await sock.relayMessage(from, content.message, { messageId: content.key.id })
          } catch (e) {
            console.log('MENU ERROR:', e.message)
            await sock.sendMessage(from, { image: { url: MENU_IMAGE }, caption }, { quoted: m })
          }
          return
        }
        case 'mainmenu': return reply('┏▣ ◈ *🏷️ MAIN MENU* ◈\n│➽ menu\n│➽ allmenu\n│➽ ping\n│➽ alive\n│➽ owner\n│➽ runtime\n┗▣')
        case 'convertermenu': return reply('┏▣ ◈ *🪅 CONVERTER MENU* ◈\n│➽ sticker\n│➽ toimage\n│➽ base64\n│➽ ebinary\n│➽ dbinary\n│➽ fliptext\n│➽ qrcode\n┗▣')
        case 'allmenu': case 'help': {
          const used = process.memoryUsage().rss / 1024 / 1024
          const totalMem = os.totalmem() / 1024 / 1024 / 1024
          const pct = Math.min(100, Math.round(used / 1024 / totalMem * 100))
          const bar = '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10))
          const speed = Math.max(0, Date.now() - m.messageTimestamp * 1000)
          const more = '\u200e'.repeat(400)
          return reply(`┏▣ ◈ *${BOTNAME}* ◈\n┃ *ᴏᴡɴᴇʀ* : ${OWNERNAME}\n┃ *ᴘʀᴇғɪx* : [ ${PREFIX} ]\n┃ *ᴘᴀɴᴇʟ* : ${PANEL}\n┃ *ᴘʟᴜɢɪɴs* : 230\n┃ *ᴍᴏᴅᴇ* : ${MODE}\n┃ *ᴠᴇʀsɪᴏɴ* : 3.3.1\n┃ *sᴘᴇᴇᴅ* : ${speed}ms\n┃ *ᴜsᴀɢᴇ* : ${used.toFixed(0)} MB of ${totalMem.toFixed(0)} GB\n┃ *ʀᴀᴍ:* [${bar}] ${pct}%\n┗▣\n${more}\n` + Object.values(MENUS).map(menuText).join('\n\n'))
        }
        case 'getsession': case 'sessionid': {
          if (!isOwner) return reply('Owner tu 👑')
          const files = {}
          for (const f of fs.readdirSync('./session')) files[f] = fs.readFileSync('./session/' + f, 'utf8')
          const id = 'KYLE-XMD~' + Buffer.from(JSON.stringify(files)).toString('base64')
          await sock.sendMessage(OWNER + '@s.whatsapp.net', { text: id })
          return reply('SESSION ID imetumwa DM yako 🔐 Usimpe mtu')
        }
        case 'mode': if (!isOwner) return reply('Owner tu'); MODE = q === 'private' ? 'private' : 'public'; return reply('Mode: ' + MODE)
        case 'setprefix': if (!isOwner || !q) return reply('.setprefix !'); PREFIX = q[0]; return reply('Prefix: ' + PREFIX)
        case 'setbotname': if (!isOwner || !q) return reply('.setbotname KYLE XMD'); BOTNAME = q; return reply('Bot: ' + q)
        case 'setownername': if (!isOwner || !q) return reply('.setownername Kyle_Boy'); OWNERNAME = q; return reply('Owner: ' + q + ' ✅')
        case 'getsettings': case 'allvar': return reply(Object.entries(settings).map(([k,v]) => `${k}: ${v ? 'ON' : 'OFF'}`).join('\n') || 'Hakuna ON')
        case 'resetsetting': if (!isOwner) return; Object.keys(settings).forEach(k => delete settings[k]); return reply('Reset ✅')
        case 'addbadword': if (!isOwner || !q) return; badwords.push(q.toLowerCase()); return reply('Added: ' + q)
        case 'deletebadword': { const i = badwords.indexOf(q.toLowerCase()); if (i > -1) badwords.splice(i,1); return reply('Deleted') }
        case 'addsudo': if (!isOwner) return; sudo.push(q.replace(/\D/g,'')); return reply('Sudo ' + q)
        case 'delsudo': { const i = sudo.indexOf(q.replace(/\D/g,'')); if (i > -1) sudo.splice(i,1); return reply('Deleted') }
        case 'addignorelist': if (!isOwner) return; ignoreList.push(q.replace(/\D/g,'')); return reply('Ignored ' + q)
        case 'delignorelist': { const i = ignoreList.indexOf(q.replace(/\D/g,'')); if (i > -1) ignoreList.splice(i,1); return reply('Deleted') }
        case 'getid': return reply(from + '\n' + sender)
        case 'blocklist': { const l = await sock.fetchBlocklist().catch(() => []); return reply(l.join('\n') || 'Hakuna') }
        case 'mypp': { const url = await sock.profilePictureUrl(sock.user.id, 'image').catch(() => null); return url ? sock.sendMessage(from, { image: { url } }) : reply('Huna pp') }
        case 'removepp': if (!isOwner) return; await sock.removeProfilePicture(sock.user.id); return reply('PP deleted')
        case 'setbio': if (!isOwner) return; await sock.updateProfileStatus(q); return reply('Bio ✅')
        case 'lastseen': if (!isOwner) return; await sock.updateLastSeenPrivacy(q || 'all'); return reply('Lastseen ' + (q || 'all'))
        case 'onlineprivacy': if (!isOwner) return; await sock.updateOnlinePrivacy(q || 'all'); return reply('Online ' + (q || 'all'))
        case 'readprivacy': if (!isOwner) return; await sock.updateReadReceiptsPrivacy(q || 'all'); return reply('Read ' + (q || 'all'))
        case 'clearchat': return reply('Futa chat mwenyewe')
        case 'forward': if (!quoted?.quotedMessage) return reply('Reply, .forward'); return sock.sendMessage(OWNER + '@s.whatsapp.net', { forward: { key: m.key, message: quoted.quotedMessage } })
        case 'systemstatus': return reply(`${BOTNAME}\nOwner: ${OWNERNAME}\nPanel: ${PANEL}\nMode: ${MODE}\nPrefix: ${PREFIX}`)
        case 'menustyle': case 'setfont': case 'settimezone': case 'setwatermark': case 'setstickerauthor': case 'setstickerpackname': case 'setalive': case 'setstatusemoji': case 'setsecondnumber': case 'setownernumber': case 'setcontextlink': case 'setchannelreactemoji': case 'setstatusreplymessage': case 'setanticallmsg': case 'setvar': case 'setwarn': case 'set': case 'setgoodbye':
          if (!isOwner) return reply('Owner tu'); settings[cmd] = q; return reply(cmd + ' = ' + q)
        case 'getvar': return reply(settings['set' + q] || settings[q] || 'haijawekwa')
        case 'delvar': case 'delwelcome': case 'delgoodbye': case 'delgfilter': case 'delpfilter': case 'delcountrycode': case 'delalternatenumber': case 'delanticallmsg':
          if (!isOwner) return; delete settings[cmd.replace('del','set')]; return reply('Deleted ✅')
        case 'addmenuimage': case 'addmenuvideo': case 'setmenuimage': case 'setmenuvideo': case 'clearmenuimages': case 'clearmenuvideos': return reply('Menu image inakuja 🖼️')
        case 'gfilter': case 'pfilter': case 'listgfilter': case 'listpfilter': case 'listwarn': case 'resetwarn': case 'listcountrycode': case 'addcountrycode': case 'listdisabled': case 'disable': case 'enable': return reply(cmd + ': ' + (q || 'ON ✅'))
        case 'ping': return reply(`🏓 ${Math.max(0, Date.now() - m.messageTimestamp * 1000)}ms`)
        case 'alive': return reply('Niko hai 🔥 ' + BOTNAME)
        case 'owner': return reply(`${OWNERNAME}\nwa.me/${OWNER}`)
        case 'whoami': return reply('+' + senderNum)
        case 'time': return reply(new Date().toLocaleString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' }))
        case 'date': return reply(new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Dar_es_Salaam' }))
        case 'runtime': case 'uptime': case 'botstatus': { const s = Math.floor((Date.now()-start)/1000); return reply(`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m`) }
        case 'calc': case 'calculate': return /^[\d+\-*/().\s]+$/.test(q) ? reply('= ' + Function('return ('+q+')')()) : reply('.calc 5*5')
        case 'ai': case 'gpt': { if (!q) return reply('.ai swali'); await reply('🤔...'); return reply(await (await fetch('https://text.pollinations.ai/' + encodeURIComponent(q))).text()) }
        case 'tiktok': case 'tt': { const j = await (await fetch('https://www.tikwm.com/api/?url=' + encodeURIComponent(q))).json(); if (!j.data?.play) return reply('Imeshindikana'); return sock.sendMessage(from, { video: { url: j.data.play } }, { quoted: m }) }
        case 'sticker': case 's': {
          const qm = quoted?.quotedMessage || m.message
          if (!qm?.imageMessage && !qm?.videoMessage) return reply('Reply picha, .sticker')
          const buf = await downloadMediaMessage({ key: m.key, message: qm }, 'buffer', {})
          const sticker = new Sticker(buf, { pack: BOTNAME, author: OWNERNAME, type: StickerTypes.FULL, quality: 70 })
          return sock.sendMessage(from, await sticker.toMessage(), { quoted: m })
        }
        case 'toimage': { const qm = quoted?.quotedMessage; if (!qm?.stickerMessage) return reply('Reply sticker'); const buf = await downloadMediaMessage({ key: m.key, message: qm }, 'buffer', {}); return sock.sendMessage(from, { image: buf }) }
        case 'instagram': case 'ig': { await reply('⏳...'); const j = await (await fetch('https://api.siputzx.my.id/api/d/igdl?url=' + encodeURIComponent(q))).json(); const url = findUrl(j, ['.mp4','.jpg']); if (!url) return reply('Imeshindikana'); return url.includes('.mp4') ? sock.sendMessage(from, { video: { url } }) : sock.sendMessage(from, { image: { url } }) }
        case 'facebook': case 'fb': { await reply('⏳...'); const j = await (await fetch('https://api.siputzx.my.id/api/d/fb?url=' + encodeURIComponent(q))).json(); const url = findUrl(j, ['.mp4']); return url ? sock.sendMessage(from, { video: { url } }) : reply('Imeshindikana') }
        case 'twitter': case 'x': { const j = await (await fetch('https://api.siputzx.my.id/api/d/twitter?url=' + encodeURIComponent(q))).json(); const url = findUrl(j, ['.mp4']); return url ? sock.sendMessage(from, { video: { url } }) : reply('Imeshindikana') }
        case 'song': case 'ytmp3': case 'play': { await reply('⏳...'); const j = await (await fetch('https://api.siputzx.my.id/api/d/ytmp3?url=' + encodeURIComponent(q))).json(); const url = findUrl(j, ['.mp3','audio']); return url ? sock.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg' }) : reply('Imeshindikana') }
        case 'video': case 'ytmp4': { await reply('⏳...'); const j = await (await fetch('https://api.siputzx.my.id/api/d/ytmp4?url=' + encodeURIComponent(q))).json(); const url = findUrl(j, ['.mp4']); return url ? sock.sendMessage(from, { video: { url } }) : reply('Imeshindikana') }
        case 'tiktokaudio': { const j = await (await fetch('https://www.tikwm.com/api/?url=' + encodeURIComponent(q))).json(); return j.data?.music ? sock.sendMessage(from, { audio: { url: j.data.music }, mimetype: 'audio/mpeg' }) : reply('Imeshindikana') }
        case 'vv': { const qm = quoted?.quotedMessage, media = qm?.viewOnceMessageV2?.message || qm?.viewOnceMessage?.message || qm; if (!media?.imageMessage && !media?.videoMessage) return reply('Reply view-once'); const buf = await downloadMediaMessage({ key: m.key, message: media }, 'buffer', {}); return media.imageMessage ? sock.sendMessage(from, { image: buf }) : sock.sendMessage(from, { video: buf }) }
        case 'delete': if (!quoted?.stanzaId) return reply('Reply, .delete'); return sock.sendMessage(from, { delete: { remoteJid: from, fromMe: false, id: quoted.stanzaId, participant: quoted.participant } })
        case 'pp': { const url = await sock.profilePictureUrl(target || sender, 'image').catch(() => null); return url ? sock.sendMessage(from, { image: { url } }) : reply('Hana pp') }
        case 'block': if (!isOwner) return reply('Owner tu'); await sock.updateBlockStatus(target || from, 'block'); return reply('Blocked')
        case 'unblock': if (!isOwner) return reply('Owner tu'); await sock.updateBlockStatus(target || from, 'unblock'); return reply('Unblocked')
        case 'groupinfo': return isGroup ? reply(`${meta.subject}\nMembers: ${meta.participants.length}`) : reply('Group tu')
        case 'tagall': case 'hidetag': { if (!isGroup) return reply('Group tu'); const mentions = meta.participants.map(p => p.id); return sock.sendMessage(from, { text: cmd === 'tagall' ? (q || '📢') + '\n' + mentions.map(x => '@' + x.split('@')[0]).join(' ') : (q || '📢'), mentions }) }
        case 'kick': if (needAdmin() || !target) return reply('.kick @mtu'); await sock.groupParticipantsUpdate(from, [target], 'remove'); return reply('👋')
        case 'add': if (needAdmin() || !target) return reply('.add 2557xx'); await sock.groupParticipantsUpdate(from, [target], 'add'); return reply('✅')
        case 'promote': if (needAdmin() || !target) return; await sock.groupParticipantsUpdate(from, [target], 'promote'); return reply('👑')
        case 'demote': if (needAdmin() || !target) return; await sock.groupParticipantsUpdate(from, [target], 'demote'); return reply('✅')
        case 'mute': if (needAdmin()) return; await sock.groupSettingUpdate(from, 'announcement'); return reply('🔇')
        case 'unmute': if (needAdmin()) return; await sock.groupSettingUpdate(from, 'not_announcement'); return reply('🔊')
        case 'link': if (needAdmin()) return; return reply('https://chat.whatsapp.com/' + await sock.groupInviteCode(from))
        case 'revoke': if (needAdmin()) return; await sock.groupRevokeInvite(from); return reply('🔄')
        case 'setname': if (isGroup) { if (needAdmin() || !q) return; await sock.groupUpdateSubject(from, q); return reply('✅') } if (!isOwner) return; await sock.updateProfileName(q); return reply('✅')
        case 'setdesc': if (needAdmin() || !q) return; await sock.groupUpdateDescription(from, q); return reply('✅')
        case 'antilink': if (needAdmin()) return; q === 'on' ? antilink.add(from) : antilink.delete(from); return reply('Antilink ' + (antilink.has(from) ? 'ON' : 'OFF'))
        case 'welcome': if (needAdmin()) return; q === 'on' ? welcome.add(from) : welcome.delete(from); return reply('Welcome ' + (welcome.has(from) ? 'ON' : 'OFF'))
        case 'cat': return sock.sendMessage(from, { image: { url: 'https://cataas.com/cat' } })
        case 'dog': { const j = await (await fetch('https://dog.ceo/api/breeds/image/random')).json(); return sock.sendMessage(from, { image: { url: j.message } }) }
        case 'fox': { const j = await (await fetch('https://randomfox.ca/floof/')).json(); return sock.sendMessage(from, { image: { url: j.image } }) }
        case 'panda': return sock.sendMessage(from, { image: { url: 'https://some-random-api.com/img/panda' } })
        case 'jokes': { const j = await (await fetch('https://icanhazdadjoke.com/', { headers: { Accept: 'application/json' } })).json(); return reply(j.joke) }
        case 'fact': { const j = await (await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random')).json(); return reply(j.text) }
        case 'advice': { const j = await (await fetch('https://api.adviceslip.com/advice')).json(); return reply(j.slip.advice) }
        case 'quotes': { const j = await (await fetch('https://dummyjson.com/quotes/random')).json(); return reply(j.quote) }
        case 'weather': { const j = await (await fetch('https://wttr.in/' + encodeURIComponent(q) + '?format=j1')).json(); return reply(`${q} ${j.current_condition[0].temp_C}°C`) }
        case 'wiki': { const j = await (await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(q))).json(); return reply(j.extract || 'Haikupatikana') }
        case 'define': { const j = await (await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(q))).json(); return reply(j[0]?.meanings[0]?.definitions[0]?.definition || 'Haikupatikana') }
        case 'translate': { const [lang, ...rest] = args; const j = await (await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(rest.join(' '))}&langpair=en|${lang}`)).json(); return reply(j.responseData.translatedText) }
        case 'bible': { const j = await (await fetch('https://bible-api.com/' + encodeURIComponent(q || 'john 3:16'))).json(); return reply(j.text || 'Haikupatikana') }
        case 'quran': { const [s,a] = (q || '1:1').split(':'); const j = await (await fetch(`https://api.alquran.cloud/v1/ayah/${s}:${a}/en.asad`)).json(); return reply(j.data?.text || 'Haikupatikana') }
        case 'npm': { const j = await (await fetch('https://registry.npmjs.org/' + encodeURIComponent(q))).json(); return reply(j.name ? j.name + ' v' + j['dist-tags'].latest : 'Haikupatikana') }
        case 'github': { const j = await (await fetch('https://api.github.com/users/' + encodeURIComponent(q))).json(); return reply(j.login || 'Haikupatikana') }
        case 'myip': { const j = await (await fetch('https://api.ipify.org?format=json')).json(); return reply(j.ip) }
        case 'geoip': case 'trackip': { const j = await (await fetch('http://ip-api.com/json/' + q)).json(); return reply(`${j.country}, ${j.city}`) }
        case 'currency': { const [amt,f,t] = args; const j = await (await fetch('https://open.er-api.com/v6/latest/' + f.toUpperCase())).json(); return reply(`${amt} ${f} = ${(amt * j.rates[t.toUpperCase()]).toLocaleString()} ${t}`) }
        case 'shorten': case 'tinyurl': return reply(await (await fetch('https://tinyurl.com/api-create.php?url=' + encodeURIComponent(q))).text())
        case 'qrcode': return sock.sendMessage(from, { image: { url: 'https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=' + encodeURIComponent(q) } })
        case 'genpass': return reply(Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2).toUpperCase())
        case 'base64': return reply(Buffer.from(q).toString('base64'))
        case 'ebinary': return reply(q.split('').map(c => c.charCodeAt(0).toString(2)).join(' '))
        case 'dbinary': return reply(q.split(' ').map(b => String.fromCharCode(parseInt(b,2))).join(''))
        case 'fliptext': return reply(q.split('').reverse().join(''))
        case 'bmi': { const [w,h] = args.map(Number); return reply(w && h ? 'BMI ' + (w/(h*h)).toFixed(1) : '.bmi 70 1.75') }
        case 'remind': return reply('⏰ ' + q)
        case '8ball': return reply(['Ndiyo','Hapana','Labda'][Math.floor(Math.random()*3)])
        case 'truth': return reply('Siri yako?')
        case 'dare': return reply('Imba 🎤')
        case 'truthordare': return reply(Math.random() < .5 ? 'TRUTH' : 'DARE')
        case 'rate': return reply(`${q || m.pushName}: ${Math.floor(Math.random()*101)}%`)
        case 'ship': return reply(`❤️ ${Math.floor(Math.random()*101)}%`)
        case 'simp': return reply(`Simp ${Math.floor(Math.random()*101)}%`)
        case 'stupidcheck': return reply(`Stupid ${Math.floor(Math.random()*101)}%`)
        case 'coin': return reply(Math.random() < .5 ? 'Heads' : 'Tails')
        case 'dice': return reply('🎲 ' + (Math.floor(Math.random()*6)+1))
        case 'rps': return reply(['rock','paper','scissors'][Math.floor(Math.random()*3)])
        case 'riddle': return reply('Miguu 4 sitembei? Meza')
        case 'wyr': return reply('Tajiri au marafiki?')
        case 'pickupline': return reply('Wewe ni WiFi? 😎')
        case 'compliment': return reply('Wewe ni wa maana ✨')
        case 'roast': return reply('Hata bot inakushangaa 😂')
        case 'insult': return reply('Acha ujinga 😂')
        case 'hack': return reply('💻 Imeshindikana 😂')
        case 'bal': { const e = getEco(sender); return reply(`💰 ${e.bal} 🏦 ${e.bank}`) }
        case 'daily': { const e = getEco(sender); if (Date.now()-e.last < 86400000) return reply('Kesho'); e.last = Date.now(); e.bal += 1000; return reply('+1000') }
        case 'work': { const e = getEco(sender), n = Math.floor(Math.random()*500)+100; e.bal += n; return reply('+' + n) }
        case 'beg': { const e = getEco(sender), n = Math.floor(Math.random()*100); e.bal += n; return reply('+' + n) }
        case 'dep': { const e = getEco(sender), n = parseInt(q) || e.bal; if (n > e.bal) return reply('Huna'); e.bal -= n; e.bank += n; return reply('Bank ' + e.bank) }
        case 'with': { const e = getEco(sender), n = parseInt(q) || e.bank; if (n > e.bank) return reply('Huna'); e.bank -= n; e.bal += n; return reply('Wallet ' + e.bal) }
        case 'gamble': case 'slots': { const e = getEco(sender), n = parseInt(q) || 100; if (n > e.bal) return reply('Huna'); const w = Math.random() < .4; e.bal += w ? n : -n; return reply(w ? '🎰 +' + n : '🎰 -' + n) }
        case 'rob': { const e = getEco(sender), n = Math.floor(Math.random()*300); e.bal += n; return reply('+' + n) }
        case 'rich': case 'lb': return reply([...eco.entries()].sort((a,b) => b[1].bal-a[1].bal).slice(0,10).map(([id,e],i) => `${i+1}. +${id.split('@')[0]}: ${e.bal}`).join('\n') || 'Hakuna')
        default: return reply('Command haipo, .menu')
      }
    } catch (e) { console.log(e); reply('Error: ' + e.message) }
  })
}
run()
