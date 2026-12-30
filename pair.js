const express = require('express')
const fs = require('fs')
const pino = require('pino')
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys')

const app = express()

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="sw">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>KYLE-XMD PAIRING</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:Arial,sans-serif}
body{background:#000;color:#fff;min-height:100vh;display:flex;justify-content:center;padding:28px 16px;background-image:radial-gradient(circle at 50% 0%,#063d16 0%,#000 45%)}
.wrap{width:100%;max-width:460px;text-align:center}
.logo{width:112px;height:112px;margin:0 auto 18px;border:3px solid #00e676;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:58px;font-weight:900;color:#00e676;position:relative;box-shadow:0 0 28px #00e67666,inset 0 0 22px #00e67633}
.crown{position:absolute;top:-24px;font-size:34px}
h1{font-size:34px;letter-spacing:1px}
h1 span{color:#00e676}
.sub{color:#ddd;margin:10px 0 24px;font-size:17px}
.card{border:1px solid #00e67655;border-radius:18px;padding:22px 18px;background:#050505cc;box-shadow:0 0 22px #00e67622;text-align:left}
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
.steps{margin-top:24px;text-align:left}
.steps h3{margin-bottom:14px}
.step{display:flex;gap:14px;align-items:flex-start;margin:14px 0;color:#eee;line-height:1.45}
.num{min-width:34px;height:34px;border-radius:50%;background:#00e676;color:#000;font-weight:900;display:flex;align-items:center;justify-content:center}
.safe{margin-top:20px;border:1px solid #00e67644;border-radius:14px;padding:16px;display:flex;gap:14px;text-align:left;background:#050505}
.safe b{color:#00e676}
.safe p{color:#ccc;margin-top:4px;line-height:1.45}
.features{display:flex;justify-content:space-between;margin-top:22px;color:#ddd;font-size:14px}
.features div{text-align:center;flex:1}
.features i{display:block;font-style:normal;font-size:24px;margin-bottom:6px}
footer{margin-top:26px;color:#888;font-size:14px}
footer b{color:#00e676}
</style>
</head>
<body>
<div class="wrap">
  <div class="logo"><div class="crown">👑</div>K</div>
  <h1>KYLE-<span>XMD</span> PAIRING</h1>
  <p class="sub">Unganisha WhatsApp yako na KYLE-XMD Bot kwa urahisi.</p>

  <div class="card">
    <label>Namba ya WhatsApp</label>
    <div class="input"><span>☎</span><input id="number" inputmode="numeric" placeholder="2557XXXXXXXX"></div>
    <button id="btn" onclick="getCode()">🔗 GET PAIRING CODE</button>
    <div class="codebox" id="codebox">
      <small>PAIRING CODE YAKO</small>
      <div id="code">---- ----</div>
      <button onclick="copyCode()">⧉ COPY CODE</button>
    </div>
    <div id="msg"></div>
  </div>

  <div class="steps">
    <h3>Jinsi ya kuunganisha</h3>
    <div class="step"><div class="num">1</div><p>Andika namba yako ya WhatsApp yenye code ya nchi. Mfano: <b>2557XXXXXXXX</b></p></div>
    <div class="step"><div class="num">2</div><p>Bonyeza <b>GET PAIRING CODE</b>, kisha copy code utakayopewa.</p></div>
    <div class="step"><div class="num">3</div><p>Fungua WhatsApp &gt; <b>Linked Devices</b> &gt; <b>Link a Device</b> &gt; <b>Link with phone number instead</b>, kisha ingiza code.</p></div>
  </div>

  <div class="safe"><div style="font-size:28px">🛡️</div><div><b>Salama &amp; ya haraka</b><p>SESSION ID yako itatumwa moja kwa moja kwenye WhatsApp yako baada ya kuunganisha.</p></div></div>

  <div class="features">
    <div><i>⚡</i>Fast</div>
    <div><i>🔒</i>Secure</div>
    <div><i>🟢</i>24/7 Online</div>
  </div>

  <footer>© <b>KYLE-XMD</b> • Powered by KYLE</footer>
</div>
<script>
async function getCode(){
  const number=document.getElementById('number').value.replace(/\\D/g,'')
  const btn=document.getElementById('btn'), msg=document.getElementById('msg')
  if(number.length<10){msg.textContent='Andika namba sahihi yenye code ya nchi.';return}
  btn.disabled=true;btn.textContent='INATAFUTA CODE...';msg.textContent=''
  try{
    const r=await fetch('/pair?number='+number)
    const d=await r.json()
    if(!d.code) throw new Error(d.error||'Imeshindikana, jaribu tena.')
    document.getElementById('code').textContent=d.code
    document.getElementById('codebox').style.display='block'
  }catch(e){msg.textContent=e.message}
  btn.disabled=false;btn.innerHTML='🔗 GET PAIRING CODE'
}
function copyCode(){
  navigator.clipboard.writeText(document.getElementById('code').textContent.replace(/-/g,''))
  document.getElementById('msg').textContent='Code ime-copy ✅'
}
</script>
</body>
</html>`)
})

app.get('/pair', async (req, res) => {
  const number = (req.query.number || '').replace(/\D/g, '')
  if (!number) return res.json({ error: 'Weka namba ya WhatsApp.' })

  const folder = './pair-' + number
  fs.rmSync(folder, { recursive: true, force: true })
  let sent = false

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
          if (!res.headersSent) res.json({ error: 'Imeshindikana, jaribu tena.' })
        }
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
          await sock.sendMessage(number + '@s.whatsapp.net', { text: id })
        } catch (e) { console.log(e) }
        setTimeout(() => { sock.end(); fs.rmSync(folder, { recursive: true, force: true }) }, 2000)
      }
      if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) startPair()
    })
  }

  startPair().catch(() => { if (!res.headersSent) res.json({ error: 'Imeshindikana, jaribu tena.' }) })
})

app.listen(process.env.SERVER_PORT || process.env.PORT || 3000, () => console.log('Pairing website inawaka'))
