import express from 'express'
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys'
import pino from 'pino'
import fs from 'fs'

const REPO = 'https://github.com/Kyle-Tech2027/KYLE-XMD'
const CHANNEL = 'https://whatsapp.com/channel/0029VbBpYx9GehEHeCYV3j0e'
const app = express()
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => res.send(`<h2>⚡ KYLE XMD PAIRING</h2><form method="POST" action="/pair"><input name="number" placeholder="2557xxxxxxxx" required><button>Get Pairing Code</button></form>`))

app.post('/pair', async (req, res) => {
  const number = req.body.number.replace(/\D/g, '')
  const folder = './pair-' + number
  fs.rmSync(folder, { recursive: true, force: true })
  let sent = false
  const startPair = async () => {
    const { state, saveCreds } = await useMultiFileAuthState(folder)
    const sock = makeWASocket({ auth: state, logger: pino({ level: 'silent' }), browser: ['Ubuntu', 'Chrome', '20.0.04'] })
    sock.ev.on('creds.update', saveCreds)
    if (!sock.authState.creds.registered && !sent) {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(number)
          sent = true
          if (!res.headersSent) res.send(`<h2>Pairing Code: ${code}</h2><p>WhatsApp > Linked Devices > Link with phone number</p><p>SESSION ID itatumwa WhatsApp yako</p>`)
        } catch { if (!res.headersSent) res.send('Imeshindikana, jaribu tena') }
      }, 3000)
    }
    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
      console.log('CONNECTION:', connection, lastDisconnect?.error?.output?.statusCode)
      if (connection === 'open') {
        await new Promise(r => setTimeout(r, 3000))
        try {
          const files = {}
          for (const f of fs.readdirSync(folder)) files[f] = fs.readFileSync(folder + '/' + f, 'utf8')
          const id = 'KYLE-XMD~' + Buffer.from(JSON.stringify(files)).toString('base64')
          await sock.sendMessage(number + '@s.whatsapp.net', { text: `⚡ *KYLE XMD SESSION ID*\n\n${id}\n\n📂 ${REPO}\n📢 ${CHANNEL}` })
        } catch (e) { console.log(e) }
        setTimeout(() => { sock.end(); fs.rmSync(folder, { recursive: true, force: true }) }, 5000)
      }
      if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) startPair()
    })
  }
  startPair().catch(() => { if (!res.headersSent) res.send('Imeshindikana, jaribu tena') })
})

app.listen(process.env.SERVER_PORT || process.env.PORT || 3000, () => console.log('✅ Pairing website inawaka'))
