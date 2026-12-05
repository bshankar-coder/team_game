/* Real-browser interaction and screenshot checks; uses installed Chrome or Edge. */
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const artifacts = path.join(__dirname,'artifacts');
const browserPath = process.env.BROWSER_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p=>fs.existsSync(p));
if(!browserPath)throw new Error('Set BROWSER_PATH to an installed Chrome/Chromium/Edge binary.');
fs.mkdirSync(artifacts,{recursive:true});
const server = http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(root,'.'+decodeURIComponent(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);res.end();return;}
    res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'text/html');res.end(data);
  });
});
let browser,ws;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  browser=spawn(browserPath,['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${path.join(root,'.browser-test')}`,'about:blank'],{stdio:['ignore','ignore','pipe'],windowsHide:true});
  const endpoint=await new Promise((resolve,reject)=>{
    let output='';const timeout=setTimeout(()=>reject(new Error('Browser did not expose a debug endpoint: '+output.slice(-1200))),20000);
    browser.on('error',reject);browser.stderr.on('data',chunk=>{output+=chunk;const match=output.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(match){clearTimeout(timeout);resolve(match[1]);}});
  });
  const address=new URL(endpoint);
  const targets=await (await fetch(`http://${address.host}/json/list`)).json();
  const target=targets.find(t=>t.type==='page');
  ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  let nextId=0;const pending=new Map(),errors=[];
  ws.addEventListener('message',event=>{
    const m=JSON.parse(event.data);
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+': '+m.params.exceptionDetails.exception?.description);
    if(m.id&&pending.has(m.id)){const p=pending.get(m.id);clearTimeout(p.timeout);pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result);}
  });
  const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++nextId;const timeout=setTimeout(()=>{pending.delete(id);reject(new Error('Timed out: '+method));},10000);pending.set(id,{resolve,reject,timeout});ws.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;};
  const screenshot=async name=>{const result=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(result.data,'base64'));};
  await cdp('Runtime.enable');await cdp('Page.enable');
  await cdp('Emulation.setDeviceMetricsOverride',{width:1440,height:1100,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:`http://127.0.0.1:${port}/`});
  for(let i=0;i<60;i++){if(await evaluate('!!window.GameOfNoobdass'))break;await wait(100);}
  await evaluate('document.fonts.ready');
  assert.equal(await evaluate('document.querySelectorAll(".character").length'),4);
  assert.equal(await evaluate('document.querySelector(".launch strong").textContent.trim()'),'The Inferno District');
  await screenshot('selection-desktop');
  await evaluate('GameOfNoobdass.start(0)');
  await wait(200);
  assert.equal(await evaluate('GameOfNoobdass.combatActive'),false);
  assert.equal(await evaluate('GameOfNoobdass.state.stageStarted'),false);
  assert.equal(await evaluate('GameOfNoobdass.raviVisible'),true);
  await screenshot('ravi-safe-intro');
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  await evaluate('document.getElementById("overlay").hidden=true; GameOfNoobdass.state.dialogSeen=true; GameOfNoobdass.state.mission=true; GameOfNoobdass.state.stageStarted=true');
  for(const [name,x] of [['village',500],['banana',1750],['apartments',2850],['courtyard',4680]]){
    await evaluate(`GameOfNoobdass.state.player.x=${x}; GameOfNoobdass.state.player.y=514; GameOfNoobdass.state.camera=Math.min(4000,Math.max(0,${x}-500)); GameOfNoobdass.render()`);
    await screenshot('inferno-'+name);
  }
  await evaluate('GameOfNoobdass.back()');
  // Freeze the firing pose for visual checks in both directions.
  for(const [index,name,weapon,count] of [[0,'siddo','muth 47',1],[1,'munna','paad blast',5],[2,'amit','badbola-18',1],[3,'shantx','bhainsbudhi',1]]){
    await evaluate(`GameOfNoobdass.start(${index}); GameOfNoobdass.state.dialogSeen=true; GameOfNoobdass.state.player.x=600; GameOfNoobdass.state.player.y=514; GameOfNoobdass.state.camera=250`);
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
    await evaluate('document.getElementById("overlay").hidden=true; GameOfNoobdass.fire(); GameOfNoobdass.render()');
    assert.equal(await evaluate('GameOfNoobdass.state.char.weapon'),weapon);
    assert.equal(await evaluate('GameOfNoobdass.state.bullets.length'),count);
    assert.ok(await evaluate('GameOfNoobdass.state.player.attack>0'));
    await screenshot(name+'-fire-right');
    await evaluate('GameOfNoobdass.state.player.dir=-1; GameOfNoobdass.state.player.cd=0; GameOfNoobdass.state.bullets=[]; GameOfNoobdass.fire(); GameOfNoobdass.render()');
    assert.ok(await evaluate('GameOfNoobdass.state.bullets.every(b=>b.vx<0)'));
    await screenshot(name+'-fire-left');
    await evaluate('GameOfNoobdass.back()');
  }
  await evaluate('document.querySelectorAll(".character")[2].click(); document.getElementById("start").click()');
  await wait(300);
  assert.equal(await evaluate('GameOfNoobdass.state.char.type'),'plasma');
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});await wait(450);
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});
  assert.equal(await evaluate('GameOfNoobdass.mode'),'dialog');
  await screenshot('mission-dialog');
  await evaluate('document.getElementById("dialog-next").click()');
  assert.equal(await evaluate('GameOfNoobdass.state.mission'),true);
  assert.equal(await evaluate('GameOfNoobdass.state.stageStarted'),false);
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});await wait(650);
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});
  assert.equal(await evaluate('GameOfNoobdass.state.stageStarted'),true);
  assert.equal(await evaluate('GameOfNoobdass.raviVisible'),true);
  assert.equal(await evaluate('GameOfNoobdass.combatActive'),false);
  assert.equal(await evaluate('GameOfNoobdass.state.enemies[0].x'),1320);
  assert.ok(await evaluate('GameOfNoobdass.state.bullets.every(b=>b.friendly)'));
  await screenshot('ravi-safe-after-crossing');
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});
  for(let i=0;i<60;i++){if(await evaluate('GameOfNoobdass.combatActive'))break;await wait(50);}
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});
  assert.equal(await evaluate('GameOfNoobdass.combatActive'),true);
  assert.equal(await evaluate('GameOfNoobdass.raviVisible'),false);
  await screenshot('combat-after-ravi-exits');
  await evaluate('GameOfNoobdass.state.player.x=300; GameOfNoobdass.state.camera=0; GameOfNoobdass.update(1/120)');
  assert.equal(await evaluate('GameOfNoobdass.combatActive'),false);
  assert.ok(await evaluate('GameOfNoobdass.state.bullets.every(b=>b.friendly)'));
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  assert.equal(await evaluate('GameOfNoobdass.mode'),'paused');
  await evaluate('document.getElementById("resume").click()');
  assert.equal(await evaluate('GameOfNoobdass.mode'),'playing');
  await evaluate('GameOfNoobdass.state.player.x=4380; GameOfNoobdass.state.player.y=514; GameOfNoobdass.state.camera=3900');
  await wait(200);await screenshot('boss-arena');
  assert.equal(await evaluate('GameOfNoobdass.state.boss.active'),true);
  // Check real projectile collision against the final villain.
  await evaluate('GameOfNoobdass.state.player.x=4630; GameOfNoobdass.state.player.inv=100; GameOfNoobdass.state.boss.phase=0; GameOfNoobdass.keys.add("j")');
  await wait(850);
  assert.ok(await evaluate('GameOfNoobdass.state.boss.hp < GameOfNoobdass.state.boss.maxHp'));
  await evaluate('GameOfNoobdass.keys.clear(); GameOfNoobdass.state.boss.hp=1; GameOfNoobdass.state.player.cd=0; GameOfNoobdass.fire()');
  await wait(550);
  assert.equal(await evaluate('GameOfNoobdass.mode'),'won');await screenshot('victory');
  await evaluate('GameOfNoobdass.back()');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot('selection-mobile');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'));
  await evaluate('document.getElementById("start").click()');await wait(100);await screenshot('game-mobile');
  assert.equal(await evaluate('GameOfNoobdass.raviVisible'),true);
  assert.equal(await evaluate('GameOfNoobdass.combatActive'),false);
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".touch-controls")).display'),'flex');
  assert.deepEqual(errors,[]);
  console.log('PASS real browser: Ravi mission/crossing gate, enemy-free introduction and return, combat after Ravi exits, four firing poses, pause, boss fight, victory, and mobile layout.');
  console.log('Screenshots saved in tests/artifacts/.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>{if(ws)ws.close();if(browser)browser.kill();server.close();});
