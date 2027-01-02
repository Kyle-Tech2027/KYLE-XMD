import { waitUntil } from '@vercel/functions'
import zlib from 'zlib'
import express from 'express'
import fs from 'fs'
import pino from 'pino'
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys'
import { MongoClient } from 'mongodb'

let mongoClient
async function pairedCollection(name = 'paired_users') {
  if (!process.env.MONGODB_URI) return null
  if (!mongoClient) {
    mongoClient = new MongoClient(process.env.MONGODB_URI)
    await mongoClient.connect()
  }
  return mongoClient.db().collection(name)
}
async function savePairedUser(number) {
  try {
    const col = await pairedCollection()
    if (col) await col.updateOne(
      { _id: number },
      { $set: { number, lastPaired: new Date() }, $setOnInsert: { firstPaired: new Date() } },
      { upsert: true }
    )
  } catch (e) { console.log('Mongo save error:', e.message) }
}
const app = express()
app.use(express.static(process.cwd()))
app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>KYLE-XMD | WhatsApp Bot</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:Arial,sans-serif}
html{scroll-behavior:smooth}
body{background:#000;color:#fff;background-image:radial-gradient(circle at 50% 0%,#063d16 0%,#000 42%)}
.wrap{width:100%;max-width:720px;margin:auto;padding:0 18px 34px}
nav{display:flex;justify-content:space-between;align-items:center;padding:18px 0;border-bottom:1px solid #00e67633}
nav b{color:#00e676}
nav a{color:#ddd;text-decoration:none;font-size:14px;margin-left:16px}
.hero{text-align:center;padding:44px 0 26px}
.pill{display:inline-block;border:1px solid #00e67666;color:#00e676;border-radius:999px;padding:7px 14px;font-size:11px;letter-spacing:2px}
.logo{width:96px;height:96px;margin:24px auto 16px;border:3px solid #00e676;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:50px;font-weight:900;color:#00e676;position:relative;box-shadow:0 0 28px #00e67666,inset 0 0 22px #00e67633}
.crown{position:absolute;top:-22px;font-size:30px}
h1{font-size:44px;letter-spacing:1px}
h1 span{color:#00e676}
.hero h2{font-size:21px;margin:8px 0}
.hero p{color:#ccc;line-height:1.6;max-width:520px;margin:auto}
.btns{display:flex;gap:12px;justify-content:center;margin-top:24px;flex-wrap:wrap}
.btn{border:1px solid #00e676;border-radius:12px;padding:14px 22px;text-decoration:none;font-weight:900}
.primary{background:linear-gradient(90deg,#00c853,#00e676);color:#000}
.ghost{color:#00e676;background:#050505}
.stats{display:flex;justify-content:space-around;text-align:center;border-top:1px solid #00e67633;border-bottom:1px solid #00e67633;padding:22px 0;margin:10px 0 34px}
.stats b{font-size:28px;color:#00e676;display:block}
.stats small{color:#aaa}
section{margin:34px 0}
section>h2{font-size:27px}
section>.sub{color:#aaa;margin:6px 0 16px;line-height:1.5}
.card{border:1px solid #00e67644;border-radius:16px;padding:18px;background:#050505cc;box-shadow:0 0 18px #00e67618;margin-bottom:12px}
.card h3{margin-bottom:6px}
.card p{color:#bbb;line-height:1.55;font-size:15px}
.card a{color:#00e676;text-decoration:none;font-weight:700;display:inline-block;margin-top:10px}
label{font-weight:700;font-size:15px}
.input{display:flex;align-items:center;gap:10px;border:1px solid #00e67688;border-radius:12px;padding:0 14px;margin:10px 0 16px;background:#000}
.input span{color:#00e676;font-size:20px}
input{width:100%;background:transparent;border:0;outline:0;color:#fff;font-size:18px;padding:16px 0}
button{width:100%;border:0;border-radius:12px;padding:16px;background:linear-gradient(90deg,#00c853,#00e676);color:#000;font-size:17px;font-weight:900;cursor:pointer}
button:disabled{opacity:.6}
.codebox{display:none;margin-top:18px;border:1px dashed #00e676;border-radius:14px;padding:16px;text-align:center;background:#001a08}
.codebox small{color:#aaa;letter-spacing:2px}
#code{font-size:34px;font-weight:900;letter-spacing:4px;color:#00e676;margin:8px 0 14px;word-break:break-all}
#msg{margin-top:12px;color:#ffcc00;text-align:center;font-size:14px}
.step{display:flex;gap:14px;align-items:flex-start;margin:14px 0;color:#eee;line-height:1.45}
.num{min-width:34px;height:34px;border-radius:50%;background:#00e676;color:#000;font-weight:900;display:flex;align-items:center;justify-content:center}
.deploy{display:flex;justify-content:space-between;align-items:center;gap:14px}
.deploy a{border:1px solid #00e676;border-radius:10px;padding:10px 14px;margin:0;white-space:nowrap}
pre{background:#001a08;border:1px solid #00e67644;border-radius:12px;padding:16px;overflow:auto;color:#b9ffd2;line-height:1.6;font-size:13px}
details{border:1px solid #00e67633;border-radius:12px;padding:15px 16px;margin-bottom:10px;background:#050505}
summary{cursor:pointer;font-weight:700}
details p{color:#bbb;line-height:1.55;margin-top:10px}
.cta{text-align:center;padding:28px 18px}
.notice{border-color:#ffcc0066}
.notice h3{color:#ffcc00}
footer{border-top:1px solid #00e67633;padding-top:22px;color:#888;font-size:14px;line-height:1.8}
footer b{color:#00e676}
footer a{color:#ccc;text-decoration:none;margin-right:14px}
</style>
</head>
<body>
<div class="wrap">
<nav><b>KYLE-XMD</b><div><a href="#pair">Pairing</a><a href="#download">Download</a><a href="#faq">FAQ</a></div></nav>

<div class="hero">
  <span class="pill">WHATSAPP BOT PLATFORM</span>
  <img src="/kyle.jpg" style="width:100%;max-width:420px;border-radius:18px;border:2px solid #ff1744;box-shadow:0 0 30px #ff174466;margin:24px auto 16px;display:block">
  <h1>KYLE-<span>XMD</span></h1>
  <h2>The Ultimate WhatsApp Bot Experience</h2>
  <p>A bot packed with group management, AI chatbot, stickers, media downloads and status tools. Pair in seconds, deploy anywhere.</p>
  <div class="btns">
    <a class="btn primary" href="#pair">Pair a device</a>
    <a class="btn ghost" href="https://github.com/Kyle-Tech2027/KYLE-XMD" target="_blank">View source</a>
  </div>
</div>

<div class="stats">
  <div><b>200+</b><small>Commands</small></div>
  <div><b>1</b><small>Pairing method</small></div>
  <div><b>24/7</b><small>Online</small></div>
</div>

<section>
  <h2>Quick access</h2>
  <p class="sub">Everything you need to get started with KYLE-XMD.</p>
  <div class="card"><h3>Use 8-digit pairing code</h3><p>Link your WhatsApp with a pairing code.</p><a href="#pair">Open pairing →</a></div>
  <div class="card"><h3>Download</h3><p>Download KYLE-XMD from GitHub.</p><a href="#download">Download bot file →</a></div>
  <div class="card"><h3>Other methods</h3><p>Deploy on Heroku, Railway, Render or another panel.</p><a href="#deploy">Get started →</a></div>
</section>

<section id="pair">
  <h2>Pair a device</h2>
  <p class="sub">Enter your number to get a pairing code.</p>
  <div class="card">
    <label>WhatsApp number</label>
    <div class="input"><span>☎</span><input id="number" inputmode="numeric" placeholder="2557XXXXXXXX"></div>
    <button id="btn" onclick="getCode()">🔗 GET PAIRING CODE</button>
    <div class="codebox" id="codebox">
      <small>YOUR PAIRING CODE</small>
      <div id="code">---- ----</div>
      <button onclick="copyCode()">⧉ COPY CODE</button>
    </div>
    <div id="msg"></div>
  </div>
  <div class="step"><div class="num">1</div><p>Enter your number with country code. Example: <b>2557XXXXXXXX</b></p></div>
  <div class="step"><div class="num">2</div><p>Tap <b>GET PAIRING CODE</b>, then copy the code.</p></div>
  <div class="step"><div class="num">3</div><p>WhatsApp &gt; <b>Linked Devices</b> &gt; <b>Link a Device</b> &gt; <b>Link with phone number instead</b>, then enter the code. Your SESSION ID will be sent to your WhatsApp.</p></div>
</section>

<section>
  <h2>Why KYLE-XMD</h2>
  <p class="sub">Everything a WhatsApp user needs, in one place.</p>
  <div class="card"><h3>Group management</h3><p>Antilink, welcome, kick, promote, demote, tagall and hidetag.</p></div>
  <div class="card"><h3>AI chatbot</h3><p>A chatbot that answers questions and chats with people in DMs and groups.</p></div>
  <div class="card"><h3>Stickers &amp; media</h3><p>Sticker maker, YouTube, TikTok, Instagram and Facebook downloads.</p></div>
  <div class="card"><h3>Status tools</h3><p>Auto view status, auto react and anti-delete tools.</p></div>
  <div class="card"><h3>Easy deploy</h3><p>Pair with a code, then run it on your favourite panel.</p></div>
</section>

<section id="download">
  <h2>Download</h2>
  <p class="sub">Official builds and source.</p>
  <div class="card"><h3>KYLE-XMD release</h3><p>Download the latest version of KYLE-XMD.</p><a href="https://github.com/Kyle-Tech2027/KYLE-XMD" target="_blank">Latest release →</a></div>
  <div class="card"><h3>GitHub Repository</h3><p>Visit the bot repository on GitHub.</p><a href="https://github.com/Kyle-Tech2027/KYLE-XMD" target="_blank">GitHub repo →</a></div>
</section>

<section id="deploy">
  <h2>One-click deploy</h2>
  <p class="sub">Your bot, on your platform, in minutes.</p>
  <div class="card deploy"><div><h3>Heroku</h3><p>Deploy on the Heroku platform.</p></div><a href="https://heroku.com/deploy" target="_blank">Deploy now</a></div>
  <div class="card deploy"><div><h3>Railway</h3><p>Deploy on Railway.</p></div><a href="https://railway.app" target="_blank">Deploy now</a></div>
  <div class="card deploy"><div><h3>Render</h3><p>Deploy on Render.</p></div><a href="https://render.com" target="_blank">Deploy now</a></div>
  <div class="card deploy"><div><h3>KataBump</h3><p>Deploy on KataBump panel.</p></div><a href="https://katabump.com" target="_blank">Deploy now</a></div>
</section>

<section>
  <h2>Install guide</h2>
  <p class="sub">Pick your machine, copy the commands.</p>
  <pre>git clone https://github.com/Kyle-Tech2027/KYLE-XMD
cd KYLE-XMD
npm install
npm start</pre>
</section>

<section id="faq">
  <h2>Frequently asked</h2>
  <p class="sub">Questions people ask most.</p>
  <details><summary>What is KYLE-XMD?</summary><p>It is a WhatsApp bot with group commands, AI, downloads, stickers and many other tools.</p></details>
  <details><summary>How do I pair my WhatsApp?</summary><p>Enter your number above, get the pairing code, then enter it in Linked Devices.</p></details>
  <details><summary>Where do I put the SESSION ID?</summary><p>Put it in an environment variable called SESSION_ID on your panel.</p></details>
  <details><summary>Is my number stored?</summary><p>No, it is only used to generate the pairing code and send you the SESSION ID.</p></details>
  <details><summary>What if the code expires?</summary><p>Tap GET PAIRING CODE again to get a new code.</p></details>
</section>

<section class="card cta">
  <h2>Ready to automate WhatsApp?</h2>
  <p style="margin:10px 0 20px">Link your device in under a minute.</p>
  <div class="btns">
    <a class="btn primary" href="#pair">Pair a device</a>
    <a class="btn ghost" href="#download">Download the bot</a>
  </div>
</section>

<div class="card notice">
  <h3>Important notice</h3>
  <p>KYLE-XMD is for personal use and learning. Do not use it for spam or to break WhatsApp rules, your account may be banned.</p>
</div>

<footer>
  <b>KYLE-XMD</b><br>WhatsApp bot platform<br>
  <a href="#pair">Pairing</a><a href="https://github.com/Kyle-Tech2027/KYLE-XMD" target="_blank">GitHub</a><a href="https://whatsapp.com/channel/0029VbBpYx9GehEHeCYV3j0e" target="_blank">Channel</a><a href="#faq">Support</a>
  <br>© KYLE-XMD • Powered by KYLE
</footer>
</div>

<script>
async function getCode(){
  const number=document.getElementById('number').value.replace(/\\D/g,'')
  const btn=document.getElementById('btn'), msg=document.getElementById('msg')
  if(number.length<10){msg.textContent='Enter a valid number with country code.';return}
  btn.disabled=true;btn.textContent='GETTING CODE...';msg.textContent=''
  try{
    const r=await fetch('/pair?number='+number)
    const d=await r.json()
    if(!d.code) throw new Error(d.error||'Failed, please try again.')
    document.getElementById('code').textContent=d.code
    document.getElementById('codebox').style.display='block'
  }catch(e){msg.textContent=e.message}
  btn.disabled=false;btn.innerHTML='🔗 GET PAIRING CODE'
}
function copyCode(){
  navigator.clipboard.writeText(document.getElementById('code').textContent.replace(/-/g,''))
  document.getElementById('msg').textContent='Code copied ✅'
}
</script>
<audio id="music" loop preload="auto" src="/tukunywe.mp3"></audio>
<script>
const music = document.getElementById('music');
music.volume = 0.8;
function playMusic() {
  if (music.paused) music.play().catch(() => {});
}
['pointerdown','touchend','click','keydown','input'].forEach(e => {
  document.addEventListener(e, playMusic);
});
</script>
<div id="visitors" style="position:fixed;bottom:16px;right:16px;z-index:9999;background:rgba(0,0,0,.65);color:#fff;padding:8px 14px;border-radius:999px;font-size:14px">👁 Visitors: ...</div>
<script>
fetch('/visitors').then(r => r.json()).then(d => {
  document.getElementById('visitors').textContent = '👁 Visitors: ' + d.count
}).catch(() => {})
</script>
</body>
</html>`)
})

app.get('/visitors', async (req, res) => {
  try {
    const col = await pairedCollection('site_stats')
    const doc = await col.findOneAndUpdate(
      { _id: 'visitors' },
      { $inc: { count: 1 } },
      { upsert: true, returnDocument: 'after' }
    )
    res.json({ count: doc?.count ?? doc?.value?.count ?? 1 })
  } catch (e) {
    res.json({ count: 0 })
  }
})
app.get('/pair', async (req, res) => {
  const number = (req.query.number || '').replace(/\D/g, '')
  if (!number) return res.json({ error: 'insert your whatsap number.' })
  const folder = '/tmp/pair-' + number
  fs.rmSync(folder, { recursive: true, force: true })
  let sent = false
  let finished = false
  let finish
  const done = new Promise(r => finish = r)
  const end = () => { if (!finished) { finished = true; finish() } }
  setTimeout(end, 240000)
  waitUntil(done)

  async function startPair() {
    const { state, saveCreds } = await useMultiFileAuthState(folder)
    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      browser: ['Ubuntu', 'Chrome', '20.0.04']
    })
    sock.ev.on('creds.update', saveCreds)

    if (!sock.authState.creds.registered && !sent) {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(number)
          sent = true
          if (!res.headersSent) res.json({ code })
        } catch (e) {
          console.log(e)
          if (!res.headersSent) res.json({ error: 'failed, try again.' })
          end()
        }
      }, 3000)
    }

    sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
      console.log('CONNECTION:', connection, lastDisconnect?.error?.output?.statusCode)
      if (connection === 'open') {
        savePairedUser(number)
        await new Promise(r => setTimeout(r, 3000))
        try {
          const files = { 'creds.json': fs.readFileSync(folder + '/creds.json', 'utf8') }
          const id = 'KYLE-XMD~' + zlib.gzipSync(JSON.stringify(files)).toString('base64')
          await sock.sendMessage(number + '@s.whatsapp.net', { text: id })
        } catch (e) { console.log(e) }
        setTimeout(() => { sock.end(); fs.rmSync(folder, { recursive: true, force: true }); end() }, 2000)
      }
      if (connection === 'close' && !finished) {
        if (lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) startPair()
        else end()
      }
    })
  }

  startPair().catch(() => { if (!res.headersSent) res.json({ error: 'failed, try again.' }); end() })
})

app.get('/dashboard', async (req, res) => {
  if (!process.env.ADMIN_PASSWORD || req.query.key !== process.env.ADMIN_PASSWORD) {
    return res.status(401).send('Unauthorized')
  }
  const up = Math.floor(process.uptime())
  let users = []
try {
  const col = await pairedCollection()
  if (col) users = await col.find().sort({ lastPaired: -1 }).toArray()
} catch (e) {}
const rows = users.map(u => `<div class="user"><div class="avatar">📱</div><div class="info"><div class="num">+${u.number}</div><div class="date">${new Date(u.lastPaired).toLocaleString()}</div></div><span class="badge">Paired</span></div>`).join('') || '<div class="empty">Hakuna aliyepair bado</div>'
const status = users.length ? '🟢 Online' : '🔴 Offline'
res.send(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>KYLE-XMD Dashboard</title><style>*{box-sizing:border-box}body{font-family:system-ui,sans-serif;background:#0b141a;color:#e9edef;margin:0;padding:20px}.wrap{max-width:720px;margin:auto}.head{display:flex;justify-content:space-between;align-items:center;margin:10px 0 20px}h1{color:#25d366;margin:0;font-size:28px}.sub{color:#8696a0;font-size:13px;margin-top:4px}.pill{background:#1f2c34;padding:8px 14px;border-radius:999px;font-size:13px;font-weight:600}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.card{background:#1f2c34;padding:16px;border-radius:16px}.label{color:#8696a0;font-size:12px;text-transform:uppercase;letter-spacing:.5px}.value{font-size:22px;font-weight:700;margin-top:6px}h2{margin:26px 0 12px;font-size:19px}.user{display:flex;align-items:center;gap:12px;background:#1f2c34;padding:14px 16px;border-radius:16px;margin:10px 0}.avatar{background:#0b141a;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px}.info{flex:1}.num{font-weight:700}.date{color:#8696a0;font-size:12px;margin-top:3px}.badge{background:#25d366;color:#0b141a;font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px}.empty{color:#8696a0;background:#1f2c34;padding:16px;border-radius:16px;text-align:center}</style></head><body><div class="wrap"><div class="head"><div><h1>KYLE-XMD</h1><div class="sub">Admin Dashboard</div></div><div class="pill">${status}</div></div><div class="grid"><div class="card"><div class="label">Paired Users</div><div class="value">${users.length}</div></div><div class="card"><div class="label">Uptime</div><div class="value">${up}s</div></div><div class="card"><div class="label">Node</div><div class="value">${process.version}</div></div><div class="card"><div class="label">Memory</div><div class="value">${Math.round(process.memoryUsage().rss/1024/1024)} MB</div></div></div><h2>Paired List</h2>${rows}</div></body></html>`)
})

app.listen(process.env.SERVER_PORT || process.env.PORT || 3000, () => console.log('Pairing website is live'))
