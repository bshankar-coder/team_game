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
  for(let i=0;i<60;i++){if(await evaluate('!!window.NeonOutlaws'))break;await wait(100);}
  await evaluate('document.fonts.ready');
  assert.equal(await evaluate('document.querySelectorAll(".character").length'),4);
  assert.equal(await evaluate('document.querySelector(".launch strong").textContent.trim()'),'The Inferno District');
  await screenshot('selection-desktop');
  await evaluate('NeonOutlaws.start(0)');
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  await evaluate('document.getElementById("overlay").hidden=true; NeonOutlaws.state.dialogSeen=true');
  for(const [name,x] of [['village',500],['banana',1750],['apartments',2850],['courtyard',4680]]){
    await evaluate(`NeonOutlaws.state.player.x=${x}; NeonOutlaws.state.player.y=514; NeonOutlaws.state.camera=Math.min(4000,Math.max(0,${x}-500)); NeonOutlaws.render()`);
    await screenshot('inferno-'+name);
  }
  await evaluate('NeonOutlaws.back()');
  // Freeze the firing pose for visual checks in both directions.
  for(const [index,name,weapon,count] of [[0,'siddo','muth 47',1],[1,'munna','paad blast',5],[2,'amit','badbola-18',1],[3,'shantx','bhainsbudhi',1]]){
    await evaluate(`NeonOutlaws.start(${index}); NeonOutlaws.state.dialogSeen=true; NeonOutlaws.state.player.x=600; NeonOutlaws.state.player.y=514; NeonOutlaws.state.camera=250`);
    await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
    await evaluate('document.getElementById("overlay").hidden=true; NeonOutlaws.fire(); NeonOutlaws.render()');
    assert.equal(await evaluate('NeonOutlaws.state.char.weapon'),weapon);
    assert.equal(await evaluate('NeonOutlaws.state.bullets.length'),count);
    assert.ok(await evaluate('NeonOutlaws.state.player.attack>0'));
    await screenshot(name+'-fire-right');
    await evaluate('NeonOutlaws.state.player.dir=-1; NeonOutlaws.state.player.cd=0; NeonOutlaws.state.bullets=[]; NeonOutlaws.fire(); NeonOutlaws.render()');
    assert.ok(await evaluate('NeonOutlaws.state.bullets.every(b=>b.vx<0)'));
    await screenshot(name+'-fire-left');
    await evaluate('NeonOutlaws.back()');
  }
  await evaluate('document.querySelectorAll(".character")[2].click(); document.getElementById("start").click()');
  await wait(300);
  assert.equal(await evaluate('NeonOutlaws.state.char.type'),'plasma');
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'d',code:'KeyD'});await wait(450);
  await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'d',code:'KeyD'});
  assert.equal(await evaluate('NeonOutlaws.mode'),'dialog');
  await screenshot('mission-dialog');
  await evaluate('document.getElementById("dialog-next").click()');
  assert.equal(await evaluate('NeonOutlaws.state.mission'),true);
  await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  assert.equal(await evaluate('NeonOutlaws.mode'),'paused');
  await evaluate('document.getElementById("resume").click()');
  assert.equal(await evaluate('NeonOutlaws.mode'),'playing');
  await evaluate('NeonOutlaws.state.player.x=4380; NeonOutlaws.state.player.y=514; NeonOutlaws.state.camera=3900');
  await wait(200);await screenshot('boss-arena');
  assert.equal(await evaluate('NeonOutlaws.state.boss.active'),true);
  // Check real projectile collision against the final villain.
  await evaluate('NeonOutlaws.state.player.x=4630; NeonOutlaws.state.player.inv=100; NeonOutlaws.state.boss.phase=0; NeonOutlaws.keys.add("j")');
  await wait(850);
  assert.ok(await evaluate('NeonOutlaws.state.boss.hp < NeonOutlaws.state.boss.maxHp'));
  await evaluate('NeonOutlaws.keys.clear(); NeonOutlaws.state.boss.hp=1; NeonOutlaws.state.player.cd=0; NeonOutlaws.fire()');
  await wait(550);
  assert.equal(await evaluate('NeonOutlaws.mode'),'won');await screenshot('victory');
  await evaluate('NeonOutlaws.back()');
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await screenshot('selection-mobile');
  assert.ok(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'));
  await evaluate('document.getElementById("start").click()');await wait(100);await screenshot('game-mobile');
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".touch-controls")).display'),'flex');
  assert.deepEqual(errors,[]);
  console.log('PASS real browser: selection, all four firing poses in both directions, mission, keyboard controls, pause, boss damage, victory, and responsive touch layout.');
  console.log('Screenshots saved in tests/artifacts/.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>{if(ws)ws.close();if(browser)browser.kill();server.close();});
