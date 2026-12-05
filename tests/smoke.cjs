/* Dependency-free simulation checks: node tests/smoke.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const noop = () => {};
const context = new Proxy({}, {get: (obj,key) => obj[key] || (key.startsWith('create') ? () => ({addColorStop:noop}) : noop), set:(obj,key,value) => (obj[key]=value,true)});
const elements = new Map();
class Element {
  constructor(){this.hidden=false;this.style={setProperty:noop};this.classList={toggle:noop};this.listeners={};this.dataset={};this.textContent='';this.children=[];}
  getContext(){return context;}
  addEventListener(name,fn){this.listeners[name]=fn;}
  setAttribute(){}
  appendChild(el){this.children.push(el);}
  querySelector(){return new Element();}
  focus(){}
}
const document = {getElementById:id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);}, createElement:()=>new Element(), querySelectorAll:()=>[],addEventListener:noop};
const window = {innerWidth:1200,listeners:{},requestAnimationFrame:noop,addEventListener(name,fn){this.listeners[name]=fn;}};
const sandbox=vm.createContext({document,window,Math,Set,console});
for(const file of ['inferno-scene.js','game.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),sandbox);
const game=window.GameOfNoobdass;
const step=(seconds)=>{for(let t=0;t<seconds;t+=1/120)game.update(1/120);};
function enterCombat(index=0) {
  game.start(index);
  const s=game.state;s.player.x=300;game.talk();game.acceptMission();
  s.player.x=1400;s.player.y=514;s.camera=980;game.update(1/120);
  assert.equal(s.stageStarted,true);assert.equal(game.combatActive,true);
  return s;
}
let passed=0;
function test(name,fn){fn();passed++;console.log(`PASS ${name}`);}

test('four requested characters have four different weapons',()=>{
  assert.deepEqual(Array.from(game.characters,c=>c.name),['Siddo lauda','Munna gaandu','Amit Bhadwa','ShantX Bhosdi']);
  assert.equal(new Set(game.characters.map(c=>c.type)).size,4);
});
test('all four characters spawn, land, fire, and render',()=>{
  for(let i=0;i<4;i++){
    game.start(i);step(.4);assert.equal(game.state.player.ground,true);
    game.fire();assert.equal(game.state.bullets.length,i===1?5:1);
    assert.equal(game.state.bullets[0].type,game.characters[i].type);
    game.render();
  }
});
test('Siddo fires rapid front-facing waist blasts in both directions',()=>{
  for(const dir of [1,-1]){
    game.start(0);const s=game.state,p=s.player;p.dir=dir;
    assert.equal(s.char.weapon,'muth 47');assert.equal(s.char.type,'front');
    game.fire();assert.equal(p.attack,.18);assert.equal(s.bullets.length,1);
    const b=s.bullets[0];assert.equal(b.y,p.y+45);assert.equal(Math.sign(b.vx),dir);
    assert.equal(b.x,p.x+14+dir*46);game.render();
    game.fire();assert.equal(s.bullets.length,1);step(.14);game.fire();assert.equal(s.bullets.length,2);
    step(.2);assert.equal(p.attack,0);game.render();
  }
});
test('Munna fires from hip height in both directions, with a timed firing pose',()=>{
  for(const dir of [1,-1]){
    game.start(1);const s=game.state,p=s.player;p.dir=dir;
    assert.equal(s.char.weapon,'paad blast');assert.equal(s.char.type,'butt');
    game.fire();assert.equal(p.attack,.34);
    assert.ok(s.bullets.every(b=>b.y===p.y+43&&Math.sign(b.vx)===dir));
    assert.ok(s.bullets.every(b=>Math.sign(b.x-(p.x+14))===dir));
    game.render();step(.36);assert.equal(p.attack,0);game.render();
  }
});
test('Munna butt-blasts damage guards',()=>{
  const s=enterCombat(1);s.enemies=s.enemies.slice(0,1);
  const e=s.enemies[0];e.x=1500;e.left=1500;e.right=1500;s.player.x=1400;s.player.y=514;
  game.fire();step(.2);assert.ok(e.hp<48);
});
test('opening NPC addresses each selected character and mission can be accepted',()=>{
  for(let i=0;i<4;i++){
    game.start(i);game.keys.add('d');step(.8);
    assert.equal(game.mode,'dialog');
    assert.equal(elements.get('dialog-text').textContent,`Ae ${game.characters[i].name} meri madad kar. Hacker Hatela sabki gaand maar raha. Inferno pe Kabza kar rakha hai. Bahut saare noobad hackers ko choda hai, jaa uski maar aur inferno pe kabza kar. Woh east ki taraf hai.`);
    game.acceptMission();assert.equal(game.mode,'playing');assert.equal(game.state.mission,true);
  }
});
test('Ravi gates progress before the mission, including dash and jump bypasses',()=>{
  game.start(0);const s=game.state;s.dialogSeen=true;
  s.player.x=4400;s.player.y=250;game.dash();game.keys.add('d');step(.2);game.keys.clear();
  assert.ok(s.player.x+s.player.w<s.npc.x);assert.equal(s.stageStarted,false);
  assert.equal(s.mission,false);assert.equal(s.boss.active,false);assert.equal(s.checkpoint,false);
});
test('the village introduction freezes enemies and prevents hidden enemy damage',()=>{
  game.start(0);const s=game.state;
  const e=s.enemies[0];e.x=250;e.cd=0;const oldHp=e.hp;
  game.fire();step(.5);
  assert.equal(e.x,250);assert.equal(e.cd,0);assert.equal(e.hp,oldHp);
  assert.equal(s.player.hp,100);assert.equal(game.combatActive,false);
  assert.ok(s.bullets.every(b=>b.friendly));game.render();
});
test('accepting the conversation starts the level only after passing Ravi',()=>{
  game.start(0);const s=game.state;s.player.x=300;game.talk();game.acceptMission();
  assert.equal(s.mission,true);assert.equal(s.stageStarted,false);
  game.keys.add('d');step(.6);game.keys.clear();
  assert.ok(s.player.x>s.npc.x+s.npc.w);assert.equal(s.stageStarted,true);
  assert.equal(game.raviVisible,true);assert.equal(game.combatActive,false);
  assert.equal(s.enemies[0].x,1320);game.render();
});
test('combat begins offscreen and freezes again when returning to Ravi on desktop and mobile',()=>{
  for(const width of [1200,390]){
    window.innerWidth=width;window.listeners.resize();
    const s=enterCombat(0),e=s.enemies[0];
    e.cd=0;const oldX=e.x;step(.1);
    assert.notEqual(e.x,oldX);assert.ok(s.bullets.some(b=>!b.friendly));
    s.player.x=300;s.camera=0;
    s.bullets.push({x:300,y:s.player.y+30,w:10,h:10,vx:0,vy:0,life:1,friendly:false,color:'#f00'});
    const hp=s.player.hp,frozenX=e.x,frozenCd=e.cd;
    game.update(1/120);
    assert.equal(s.stageStarted,true);assert.equal(game.raviVisible,true);assert.equal(game.combatActive,false);
    assert.equal(e.x,frozenX);assert.equal(e.cd,frozenCd);assert.equal(s.player.hp,hp);
    assert.ok(s.bullets.every(b=>b.friendly));game.render();
  }
  window.innerWidth=1200;window.listeners.resize();
});
test('double jump works and third jump is prevented',()=>{
  game.start(0);step(.5);game.jump();assert.equal(game.state.player.jumps,1);step(.1);game.jump();
  assert.equal(game.state.player.jumps,2);game.state.player.vy=0;game.jump();assert.equal(game.state.player.vy,0);
});
test('dash has cooldown and invulnerability',()=>{
  game.start(0);game.dash();assert.ok(game.state.player.dash>0);assert.ok(game.state.player.inv>0);
  game.state.player.dash=0;game.dash();assert.equal(game.state.player.dash,0);
});
test('fall damage respawns player and death allows a retry',()=>{
  game.start(0);game.state.player.y=800;game.update(1/120);assert.equal(game.state.player.hp,75);assert.ok(game.state.player.y<500);
  game.state.player.hp=20;game.state.player.y=800;game.update(1/120);assert.equal(game.mode,'dead');
  game.retry();assert.equal(game.mode,'playing');assert.equal(game.state.player.hp,100);
});
test('health pickups restore health once',()=>{
  const s=enterCombat(0);s.player.hp=50;s.player.x=1560;s.player.y=390;
  game.update(1/120);assert.equal(s.player.hp,80);assert.equal(s.pickups[0].used,true);
});
test('Siddo front blasts damage and defeat guards',()=>{
  const s=enterCombat(0);s.enemies=s.enemies.slice(0,1);
  const e=s.enemies[0];e.x=1500;e.left=1500;e.right=1500;s.player.x=1400;s.player.y=514;
  for(let i=0;i<5;i++){s.player.cd=0;game.fire();step(.12);}
  assert.equal(e.dead,true);assert.equal(s.kills,1);assert.equal(s.score,100);
});
test('Amit fires from his mouth in both directions and resets his jaw pose',()=>{
  for(const dir of [1,-1]){
    game.start(2);const s=game.state,p=s.player;p.dir=dir;
    assert.equal(s.char.weapon,'badbola-18');
    game.fire();assert.equal(p.attack,.22);assert.equal(s.bullets.length,1);
    const b=s.bullets[0];assert.equal(b.type,'plasma');assert.equal(b.y,p.y+19);
    assert.equal(b.x,p.x+14+dir*24);assert.equal(Math.sign(b.vx),dir);
    game.render();step(.25);assert.equal(p.attack,0);game.render();
  }
});
test('mouth plasma pierces multiple guards',()=>{
  const s=enterCombat(2);
  s.enemies=s.enemies.slice(0,2);s.enemies.forEach((e,i)=>{e.x=1500+i*70;e.left=e.x;e.right=e.x;});
  s.player.x=1400;s.player.y=514;game.fire();step(.25);
  assert.ok(s.enemies.every(e=>e.hp<48));
});
test('ShantX launches forehead shockwaves in both directions with a heavy cooldown',()=>{
  for(const dir of [1,-1]){
    game.start(3);const s=game.state,p=s.player;p.dir=dir;
    assert.equal(s.char.weapon,'bhainsbudhi');game.fire();assert.equal(p.attack,.4);
    const b=s.bullets[0];assert.equal(b.type,'headwave');assert.equal(b.x,p.x+14+dir*38);
    assert.equal(b.y,p.y);assert.equal(Math.sign(b.vx),dir);assert.equal(b.h,44);game.render();
    step(.45);assert.equal(p.attack,0);assert.ok(p.cd>0);
    const remaining=s.bullets.length;game.fire();assert.equal(s.bullets.length,remaining);game.render();
  }
});
test('head shockwave impact damages nearby guards and creates an expanding ring',()=>{
  const s=enterCombat(3);s.enemies=s.enemies.slice(0,2);
  s.enemies.forEach((e,i)=>{e.x=1500+i*50;e.left=e.x;e.right=e.x;});s.player.x=1400;s.player.y=514;
  game.fire();step(.25);assert.ok(s.enemies.every(e=>e.hp<48));
  assert.equal(s.shockwaves.length,1);assert.ok(s.shockwaves[0].radius>8);game.render();
  step(.4);assert.equal(s.shockwaves.length,0);
});
test('boss checkpoint, shield phases, win, and checkpoint retry work',()=>{
  const s=enterCombat(0);s.player.x=4400;s.player.y=514;game.update(1/120);
  assert.equal(s.boss.active,true);assert.equal(s.checkpoint,true);assert.equal(s.mission,true);
  s.boss.phase=3.6;game.update(1/120);assert.equal(s.boss.shield,true);
  s.boss.phase=0;game.update(1/120);assert.equal(s.boss.shield,false);
  s.player.y=800;s.player.hp=10;game.update(1/120);assert.equal(game.mode,'dead');game.retry();assert.equal(game.state.player.x,4320);
  assert.equal(game.state.mission,true);assert.equal(game.state.stageStarted,true);
  game.state.boss.dead=true;game.update(1/120);assert.equal(game.mode,'won');
  game.retry();assert.equal(game.mode,'playing');assert.equal(game.state.player.x,160);assert.equal(game.state.stageStarted,false);assert.equal(game.state.mission,false);
});
test('all platforms and three gaps can be traversed',()=>{
  const s=enterCombat(0);s.enemies=[];
  for(const edge of [1080,2220,3350]){
    s.camera=edge-500;const p=s.player;p.x=edge-100;p.y=514;p.vy=0;p.jumps=0;p.ground=true;
    game.keys.add('d');game.jump();step(.25);game.jump();step(.65);game.keys.clear();step(.4);
    assert.ok(p.x>edge+140,`cleared gap at ${edge}`);assert.ok(p.y<600,`landed beyond ${edge}`);
  }
});
test('Inferno route zones and the three lower sandbag ledges work',()=>{
  assert.deepEqual([0,1500,2800,3900,4800].map(window.InfernoScene.zone),['VILLAGE ENTRANCE','BANANA LANE','APARTMENT ROW','ARCH APPROACH','FOUNTAIN COURT']);
  for(const x of [1110,2270,3410]){
    const s=enterCombat(0);s.enemies=[];
    Object.assign(s.player,{x,y:430,vy:200,jumps:1});step(.3);
    assert.equal(s.player.y+s.player.h,515);assert.equal(s.player.ground,true);
    s.camera=Math.max(0,x-300);game.render();
  }
});
console.log(`\n${passed} checks passed.`);
