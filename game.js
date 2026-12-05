/* Game of Noobdass — standalone canvas game. All art is generated locally. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('game'), ctx = canvas.getContext('2d');
  const H = 675, WORLD = 5200, FLOOR = 580;
  let W = 1200;
  function resizeCanvas() {
    W = window.innerWidth < 600 ? 720 : 1200;
    canvas.width = W;
    canvas.style.aspectRatio = `${W} / ${H}`;
  }
  resizeCanvas();
  window.addEventListener('resize',resizeCanvas);
  const characters = [
    { name: 'Siddo lauda', role: 'THE RUNNER', weapon: 'Penis', type: 'front', color: '#d4ff58', coat: '#91b731', hair: '#202633', desc: 'Front and centre. Rapid waist blasts.', rate: .13, damage: 12, speed: 330 },
    { name: 'Munna gaandu', role: 'THE BRUISER', weapon: 'Ass', type: 'butt', color: '#ffae67', coat: '#d47b45', hair: '#372830', desc: 'Turn around. Lean in. Butt-blast.', rate: .55, damage: 14, speed: 295 },
    { name: 'Amit Bhadwa', role: 'THE TECHIE', weapon: 'Mouth Blast', type: 'plasma', color: '#80d9ff', coat: '#427fa5', hair: '#242039', desc: 'Open wide. Piercing mouth blasts.', rate: .3, damage: 24, speed: 315 },
    { name: 'ShantX Bhosdi', role: 'THE WILDCARD', weapon: 'Skull Shockwave', type: 'headwave', color: '#ce9dff', coat: '#8762b6', hair: '#282030', desc: 'Head down. Purple waves. Crowd cleared.', rate: .8, damage: 58, speed: 305 }
  ];
  const keys = new Set();
  let selected = 0, state = null, mode = 'selection', sound = false, audioCtx;
  let lastTime = 0, accumulator = 0, pointerFire = false;
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const hit = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;

  function tone(freq=220, duration=.07, type='square', volume=.035) {
    if (!sound) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq,audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30,freq*.35),audioCtx.currentTime+duration);
      gain.gain.setValueAtTime(volume,audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime+duration);
    } catch (_) { /* Audio is optional on browsers without Web Audio. */ }
  }

  function drawPerson(c, x, y, scale, char, direction=1, frame=0, gun=true, attack=0) {
    c.save(); c.translate(x,y); c.scale(scale*direction,scale);
    if (char.type === 'butt') {
      drawMunna(c,char,frame,attack);
      c.restore();
      return;
    }
    c.fillStyle = '#060b13'; c.fillRect(-12,36,13,8); c.fillRect(5,36,13,8);
    const stride = Math.sin(frame)*5;
    c.fillStyle = '#263747'; c.fillRect(-10,21,10,17+stride); c.fillRect(4,21,10,17-stride);
    const front=char.type==='front', mouth=char.type==='plasma', head=char.type==='headwave', firing=front&&attack>0;
    // Siddo braces at the hips and leans back as the front-mounted cannon fires.
    c.save();
    if(firing){c.translate(0,18);c.rotate(-.14);c.translate(0,-18);}
    if(head&&attack>0){c.translate(0,18);c.rotate(.55);c.translate(0,-18);}
    c.fillStyle = char.coat; c.fillRect(-13,-5,28,29); c.fillRect(-18,-2,7,21);
    c.fillStyle = '#161f2c'; c.fillRect(-5,-5,8,26); c.fillRect(-13,19,28,4);
    c.fillStyle = char.color; c.fillRect(-10,0,3,9); c.fillRect(5,15,6,3);
    c.save();
    if(mouth&&attack>0)c.translate(3,0);
    c.fillStyle = '#c68d71'; c.fillRect(-9,-24,22,20); c.fillRect(9,-13,7,7);
    c.fillStyle = char.hair; c.fillRect(-12,-29,26,10); c.fillRect(-12,-22,5,12); c.fillRect(-7,-31,15,4);
    c.fillStyle = '#101927'; c.fillRect(-1,-17,16,6); c.fillStyle=char.color; c.fillRect(1,-16,12,2);
    if(head){
      c.fillStyle='#534465';c.fillRect(-10,-22,24,5);
      c.fillStyle=attack>0?'#f4dfff':char.color;c.fillRect(9,-23,7,7);
      if(attack>0){
        c.strokeStyle=char.color;c.lineWidth=3;c.beginPath();c.arc(17,-20,12,-1.1,1.1);c.stroke();
        c.strokeStyle='#f4dfff';c.lineWidth=2;c.beginPath();c.moveTo(17,-22);c.lineTo(26,-25);c.moveTo(17,-18);c.lineTo(26,-15);c.stroke();
      }
    }
    if(mouth){
      // Jaw opens at the front of the face; the cyan blast starts at the lips.
      c.fillStyle='#b47c66';c.fillRect(7,-6,9,attack>0?10:6);
      c.fillStyle='#152638';c.fillRect(9,-5,7,attack>0?7:2);
      if(attack>0){
        c.fillStyle='#ddfaff';c.fillRect(11,-4,5,4);
        c.globalAlpha=.8;c.fillStyle=char.color;c.beginPath();c.moveTo(17,-4);c.lineTo(30,-10);c.lineTo(25,-4);c.lineTo(38,-3);c.lineTo(25,0);c.lineTo(30,5);c.closePath();c.fill();c.globalAlpha=1;
      }
    }
    c.restore();
    c.fillStyle='#d6a083';
    if(front||mouth||head){c.fillRect(-17,7,7,12);c.fillRect(9,7,7,12);}else c.fillRect(0,3,21,7);
    if (gun&&!front&&!mouth&&!head) {
      c.fillStyle='#101722';c.fillRect(15,-1,30,10);c.fillRect(24,7,6,10);
      c.fillStyle='#6f8090';c.fillRect(19,0,29,4);c.fillStyle=char.color;c.fillRect(23,2,9,3);
    }
    c.restore();
    if(front)drawFrontCannon(c,char,attack);
    c.restore();
  }

  function drawFrontCannon(c,char,attack) {
    // A stylized costume prop, mounted at the front of the trousers.
    const firing=attack>0,recoil=firing?2:0;
    c.fillStyle='#445333';c.fillRect(3,15,16,15);
    c.fillStyle='#809646';c.fillRect(12,17,30-recoil,11);
    c.beginPath();c.arc(42-recoil,22.5,5.5,-Math.PI/2,Math.PI/2);c.fill();
    c.fillStyle=char.color;c.fillRect(17,18,23-recoil,3);
    c.fillStyle='#243120';c.fillRect(40-recoil,20,4,5);
    if(firing){
      c.fillStyle='#f0ffb0';c.beginPath();c.moveTo(45,22);c.lineTo(55,16);c.lineTo(52,22);c.lineTo(60,24);c.lineTo(52,27);c.lineTo(55,31);c.closePath();c.fill();
    }
  }

  function drawMunna(c,char,frame,attack) {
    const firing=attack>0, stride=Math.sin(frame)*4;
    // Turn his head and body away from the target together for a natural lean.
    // The cartoon silhouette stays fully clothed in both poses.
    if(firing)c.scale(-1,1);
    c.fillStyle='#060b13';c.fillRect(-14,37,15,7);c.fillRect(6,37,15,7);
    c.fillStyle='#344354';c.fillRect(-11,22,11,16+stride);c.fillRect(5,22,11,16-stride);
    c.fillStyle='#455366';c.fillRect(-13,12,28,14);
    c.beginPath();c.ellipse(firing?-15:-11,19,firing?12:9,9,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#253345';c.lineWidth=2;c.beginPath();c.moveTo(-13,15);c.lineTo(-13,23);c.stroke();
    c.fillStyle=char.color;c.fillRect(-6,13,6,5);
    c.save();c.translate(0,16);c.rotate(firing?.65:0);
    c.fillStyle=char.coat;c.fillRect(-12,-23,27,24);
    c.fillStyle='#9b5735';c.fillRect(-12,-4,27,5);
    c.fillStyle=char.color;c.fillRect(-8,-18,4,11);
    c.fillStyle='#c68d71';c.fillRect(10,-15,7,21);c.fillRect(9,2,12,6);
    c.save();c.translate(0,-25);
    c.fillStyle='#c68d71';c.fillRect(-9,-22,23,21);c.fillRect(11,-11,6,6);
    c.fillStyle=char.hair;c.fillRect(-12,-27,27,10);c.fillRect(-12,-20,5,13);c.fillRect(-6,-30,15,5);
    c.fillStyle='#101927';c.fillRect(0,-15,16,6);c.fillStyle=char.color;c.fillRect(2,-14,12,2);
    c.restore();c.restore();
    if(firing){
      const pulse=clamp(attack/.34,0,1);
      c.globalAlpha=pulse*.75;c.fillStyle='#c8de74';
      for(let i=0;i<3;i++){c.beginPath();c.arc(-31-i*9,19+(i%2?4:-3),5+i*2,0,Math.PI*2);c.fill();}
      c.globalAlpha=1;
    }
  }

  function setupCards() {
    characters.forEach((char,i) => {
      const card = document.createElement('button');
      card.className = 'character' + (i===0?' selected':'');
      card.style.setProperty('--accent',char.color);
      card.setAttribute('aria-pressed',String(i===0));
      card.innerHTML = `<div class="portrait"><canvas width="280" height="180" aria-hidden="true"></canvas><span class="index">0${i+1}</span><span class="pick">${i===0?'✓':'+'}</span></div><div class="card-body"><span class="role">${char.role}</span><h2>${char.name}</h2><div class="weapon">${char.weapon}<span>↗</span></div><p class="description">${char.desc}</p></div>`;
      card.addEventListener('click', () => {
        selected=i;
        document.querySelectorAll('.character').forEach((el,j) => {
          el.classList.toggle('selected',i===j);el.setAttribute('aria-pressed',String(i===j));
          el.querySelector('.pick').textContent = i===j?'✓':'+';
        });
        tone(440,.06,'sine');
      });
      $('characters').appendChild(card);
      const c=card.querySelector('canvas').getContext('2d');
      c.fillStyle='#ffffff06';for(let n=0;n<7;n++)c.fillRect(25+n*40,30+n%3*20,1,160);
      c.fillStyle=char.color;c.globalAlpha=.15;c.beginPath();c.arc(140,101,62,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.strokeStyle=char.color;c.globalAlpha=.25;c.strokeRect(82,40,116,130);c.globalAlpha=1;
      c.fillStyle='#07121c88';c.beginPath();c.ellipse(142,170,64,7,0,0,Math.PI*2);c.fill();
      drawPerson(c,133,102,2.15,char,1,0,true,char.type==='butt'?.34:char.type==='front'?.18:char.type==='plasma'?.22:char.type==='headwave'?.4:0);
    });
  }

  function createState(index) {
    const platforms = [
      {x:0,y:FLOOR,w:1080,h:130},{x:1220,y:FLOOR,w:1000,h:130},
      {x:2380,y:FLOOR,w:970,h:130},{x:3510,y:FLOOR,w:1690,h:130},
      {x:630,y:470,w:200,h:22},{x:940,y:390,w:210,h:22},{x:1150,y:480,w:200,h:22},
      {x:1510,y:455,w:210,h:22},{x:1850,y:370,w:230,h:22},{x:2140,y:470,w:300,h:22},
      {x:2650,y:460,w:210,h:22},{x:2990,y:370,w:220,h:22},{x:3280,y:480,w:290,h:22},
      {x:3770,y:440,w:190,h:22},{x:4100,y:365,w:190,h:22},
      {x:4460,y:465,w:180,h:22},{x:4840,y:465,w:180,h:22}
    ];
    const enemies = [
      [770,580,670,1010],[1450,580,1280,1690],[1940,370,1870,2050],
      [2030,580,1780,2170],[2720,460,2670,2820],[2880,580,2460,3260],
      [3100,370,3010,3180],[3830,440,3790,3920],[4000,580,3600,4280]
    ].map(([x,y,left,right],i)=>({x,y:y-46,w:30,h:46,hp:48,maxHp:48,left,right,dir:i%2?1:-1,cd:1+i*.11,flash:0,dead:false}));
    return { char:characters[index], player:{x:160,y:490,w:28,h:66,vx:0,vy:0,dir:1,hp:100,ground:false,jumps:0,cd:0,attack:0,inv:0,dash:0,dashCd:0,walk:0,coyote:0},
      platforms,enemies,bullets:[],particles:[],shockwaves:[],pickups:[{x:1570,y:422},{x:2780,y:427},{x:4050,y:550}],
      npc:{x:370,y:514,w:32,h:66}, boss:{x:4860,y:476,w:64,h:104,hp:720,maxHp:720,cd:1.4,phase:0,shield:false,active:false,dead:false,flash:0},
      camera:0,time:0,kills:0,mission:false,checkpoint:false,checkpointMessage:0,shake:0,score:0,won:false,dialogSeen:false };
  }

  function start(index=selected) {
    selected=index;state=createState(index);mode='playing';keys.clear();pointerFire=false;
    $('selection').hidden=true;$('game-screen').hidden=false;$('overlay').hidden=true;$('dialog').hidden=true;
    $('weapon-label').textContent=`${state.char.name.toUpperCase()} / ${state.char.weapon.toUpperCase()} / ∞ AMMO`;
    canvas.focus();
  }
  function showOverlay(kind) {
    mode=kind;keys.clear();pointerFire=false;$('overlay').hidden=false;
    const content = {
      paused:['TAKE A BREATHER','GAME PAUSED','The district can wait. Resume when you’re ready.','RESUME MISSION →'],
      dead:['SIGNAL LOST','OUTLAW DOWN',state?.checkpoint?'You reached Hatela’s hideout. Retry from the checkpoint.':'The district isn’t done with you. Regroup and try again.','TRY AGAIN →'],
      won:['PROTOCOL TERMINATED','HATELA DEFEATED',`Ravi and the district are free. ${state?.kills || 0} guards defeated · ${state?.score || 0} points. You brought the city back online.`,'PLAY AGAIN →']
    }[kind];
    $('overlay-tag').textContent=content[0];$('overlay-title').textContent=content[1];$('overlay-text').textContent=content[2];$('resume').textContent=content[3];$('resume').focus();
  }
  function retry() {
    if(mode==='paused'){mode='playing';$('overlay').hidden=true;canvas.focus();return;}
    const checkpoint=state?.checkpoint && mode==='dead';
    start(selected);
    if(checkpoint){state.player.x=4320;state.player.y=490;state.mission=true;state.dialogSeen=true;state.checkpoint=true;state.camera=3820;}
  }
  function back() {mode='selection';keys.clear();pointerFire=false;$('selection').hidden=false;$('game-screen').hidden=true;$('dialog').hidden=true;}
  function talk() {
    if(mode!=='playing'||!state)return;
    if(Math.abs(state.player.x-state.npc.x)>125)return;
    mode='dialog';keys.clear();pointerFire=false;$('dialog').hidden=false;
    $('speaker').textContent='RAVI / DISTRICT RESIDENT';
    $('dialog-text').textContent=state.mission?'Head east, past the broken rooftops. Hatela’s shield flickers off between attacks. That’s your opening. We’re counting on you!':'Hey! I need your help. Hacker Hatela has taken over our district and turned his drones on us. Get through his guards, reach the hideout to the east, and take him down. Will you help us?';
    $('dialog-next').textContent=state.mission?'ON MY WAY →':'ACCEPT MISSION →';
    $('dialog-next').focus();
  }
  function acceptMission() {if(mode!=='dialog')return;state.mission=true;state.dialogSeen=true;mode='playing';$('dialog').hidden=true;canvas.focus();tone(660,.15,'sine');}

  function particles(x,y,color,n=10,force=140) {
    for(let i=0;i<n;i++)state.particles.push({x,y,vx:rand(-force,force),vy:rand(-force,force),life:rand(.15,.55),color,size:rand(2,5)});
  }
  function enemyDamage(enemy,damage) {
    if(enemy.dead)return;
    if(enemy===state.boss && enemy.shield){particles(enemy.x+30,enemy.y+45,'#67ddff',4);return;}
    enemy.hp-=damage;enemy.flash=.1;
    particles(enemy.x+enemy.w/2,enemy.y+enemy.h/2,state.char.color,4);
    if(enemy.hp<=0){enemy.dead=true;state.score+=enemy===state.boss?1500:100;particles(enemy.x+enemy.w/2,enemy.y+enemy.h/2,'#ffb972',25,240);tone(90,.2,'sawtooth');if(enemy!==state.boss)state.kills++;}
  }
  function explode(b) {
    const x=b.x+b.w/2,y=b.y+b.h/2;
    particles(x,y,b.color,28,260);state.shake=7;tone(70,.25,'sawtooth',.06);
    state.shockwaves.push({x,y,radius:8,life:.35,color:b.color});
    [...state.enemies,state.boss].forEach(enemy=>{
      if(!enemy.dead && (enemy!==state.boss||enemy.active)){
        const dist=Math.hypot(enemy.x+enemy.w/2-x,enemy.y+enemy.h/2-y);
        if(dist<130)enemyDamage(enemy,state.char.damage*(1-dist/200));
      }
    });
  }
  function fire() {
    const p=state.player,c=state.char;
    if(p.cd>0)return;p.cd=c.rate;p.attack=c.type==='front'?.18:c.type==='plasma'?.22:c.type==='headwave'?.4:.34;
    const butt=c.type==='butt', front=c.type==='front', mouth=c.type==='plasma', head=c.type==='headwave', count=butt?5:1;
    const originX=p.x+14+p.dir*(butt?33:front?46:mouth?24:head?38:35), originY=p.y+(butt?43:front?45:mouth?19:head?0:32);
    for(let i=0;i<count;i++){
      const angle=butt?(i-2)*.105:0;
      const speed=butt?620:head?480:mouth?740:900;
      state.bullets.push({x:originX,y:originY,w:head?24:butt?16:12,h:butt?12:head?44:5,vx:Math.cos(angle)*speed*p.dir,vy:Math.sin(angle)*speed,life:butt?.48:1.4,friendly:true,type:c.type,damage:c.damage,color:butt?'#c8de74':c.color,hit:new Set()});
    }
    particles(originX,originY+(head?22:0),butt?'#c8de74':c.color,butt?14:head?12:4,butt?100:65);
    tone(butt?65:front?320:head?90:mouth?550:240,head?.18:butt?.16:.07,butt||head?'sawtooth':front?'triangle':'square');
  }
  function hurt(amount) {
    const p=state.player;if(p.inv>0||mode!=='playing')return;
    p.hp=Math.max(0,p.hp-amount);p.inv=1.1;state.shake=9;
    particles(p.x+14,p.y+25,'#ff647d',12);tone(110,.14,'sawtooth');
    if(p.hp<=0)showOverlay('dead');
  }
  function jump() {
    if(mode!=='playing')return;
    const p=state.player;
    if(p.jumps<2){p.vy=p.jumps===0?-660:-590;p.jumps++;p.ground=false;p.coyote=0;particles(p.x+14,p.y+64,state.char.color,8,90);tone(350,.08,'triangle');}
  }
  function dash() {
    if(mode!=='playing')return;
    const p=state.player;if(p.dashCd<=0){p.dash=.17;p.dashCd=1.2;p.inv=Math.max(p.inv,.2);tone(160,.12,'sawtooth');}
  }
  function update(dt) {
    if(!state||mode!=='playing')return;
    const s=state,p=s.player;s.time+=dt;s.shake=Math.max(0,s.shake-dt*35);s.checkpointMessage=Math.max(0,s.checkpointMessage-dt);
    p.cd=Math.max(0,p.cd-dt);p.attack=Math.max(0,p.attack-dt);p.inv=Math.max(0,p.inv-dt);p.dashCd=Math.max(0,p.dashCd-dt);p.dash=Math.max(0,p.dash-dt);
    const movement=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
    if(movement)p.dir=movement;
    p.vx=p.dash>0?p.dir*930:movement*s.char.speed;
    if(p.dash>0){p.vy=0;particles(p.x+14,p.y+30,s.char.color,1,10);}else p.vy=Math.min(1000,p.vy+1800*dt);
    p.walk+=Math.abs(p.vx)*dt*.035;
    p.x=clamp(p.x+p.vx*dt,0,WORLD-p.w);
    const oldBottom=p.y+p.h;p.y+=p.vy*dt;p.ground=false;
    for(const platform of s.platforms){
      if(p.vy>=0&&oldBottom<=platform.y+1&&p.y+p.h>=platform.y&&p.x+p.w>platform.x&&p.x<platform.x+platform.w){p.y=platform.y-p.h;p.vy=0;p.ground=true;p.jumps=0;}
    }
    if(p.ground)p.coyote=.1;else{p.coyote-=dt;if(p.coyote<=0&&p.jumps===0)p.jumps=1;}
    if(p.y>H+100){p.inv=0;hurt(25);p.x=s.checkpoint?4320:Math.max(160,Math.floor((p.x-160)/650)*650);p.y=250;p.vy=0;p.jumps=0;}
    // The opening conversation is shown once, without blocking movement with a modal on spawn.
    if(!s.dialogSeen&&p.x>265&&p.x<500){s.dialogSeen=true;talk();return;}
    if(keys.has('j')||pointerFire)fire();
    for(const e of s.enemies){
      if(e.dead)continue;e.flash=Math.max(0,e.flash-dt);
      e.x+=e.dir*55*dt;if(e.x<e.left){e.x=e.left;e.dir=1;}if(e.x>e.right){e.x=e.right;e.dir=-1;}
      e.cd-=dt;
      if(Math.abs(p.x-e.x)<650&&Math.abs(p.y-e.y)<220&&e.cd<=0){
        const angle=Math.atan2(p.y+28-(e.y+18),p.x+14-(e.x+15));
        s.bullets.push({x:e.x+15,y:e.y+18,w:9,h:6,vx:Math.cos(angle)*285,vy:Math.sin(angle)*285,life:2.5,friendly:false,color:'#ff647d'});e.cd=1.65;
      }
      if(hit(p,e))hurt(15);
    }
    const b=s.boss;
    if(p.x>4250&&!s.checkpoint){s.checkpoint=true;s.checkpointMessage=3;p.hp=Math.min(100,p.hp+35);}
    if(p.x>4370&&!b.active){
      if(!s.mission){s.mission=true;s.checkpointMessage=4;} // Keep a skipped conversation from soft-locking the level.
      b.active=true;tone(80,.4,'sawtooth');
    }
    if(b.active&&!b.dead){
      b.phase+=dt;b.shield=b.phase%5>3.5;b.flash=Math.max(0,b.flash-dt);b.cd-=dt;
      b.x=4770+Math.sin(b.phase*.7)*130;
      if(b.cd<=0){
        const angle=Math.atan2(p.y+30-(b.y+40),p.x+14-(b.x+32));
        for(let i=-2;i<=2;i++)s.bullets.push({x:b.x+32,y:b.y+40,w:12,h:8,vx:Math.cos(angle+i*.18)*310,vy:Math.sin(angle+i*.18)*310,life:3.2,friendly:false,color:'#dc82ff'});
        b.cd=b.hp<b.maxHp*.5?.8:1.25;particles(b.x+32,b.y+40,'#dc82ff',10,100);
      }
      if(hit(p,b))hurt(22);
    }
    for(const bullet of s.bullets){
      if(bullet.life<=0)continue;
      bullet.life-=dt;bullet.x+=bullet.vx*dt;bullet.y+=bullet.vy*dt;
      if(bullet.type==='headwave'&&Math.random()<.4)particles(bullet.x+bullet.w/2,bullet.y+bullet.h/2,bullet.color,1,30);
      if(bullet.friendly){
        for(const target of [...s.enemies,...(b.active?[b]:[])]){
          if(target.dead||bullet.hit.has(target)||!hit(bullet,target))continue;
          bullet.hit.add(target);
          if(bullet.type==='headwave'){explode(bullet);bullet.life=0;break;}
          enemyDamage(target,bullet.damage);
          if(bullet.type!=='plasma'){bullet.life=0;break;}
        }
      }else if(hit(bullet,p)){hurt(12);bullet.life=0;}
      if(bullet.life>0&&s.platforms.some(platform=>hit(bullet,platform))){if(bullet.type==='headwave')explode(bullet);bullet.life=0;}
    }
    s.bullets=s.bullets.filter(b=>b.life>0&&b.x>-50&&b.x<WORLD+50);
    for(const item of s.pickups){if(!item.used&&hit(p,{x:item.x-12,y:item.y-12,w:24,h:24})&&p.hp<100){item.used=true;p.hp=Math.min(100,p.hp+30);particles(item.x,item.y,'#9bffbb',15);tone(650,.18,'sine');}}
    for(const part of s.particles){part.life-=dt;part.x+=part.vx*dt;part.y+=part.vy*dt;part.vy+=250*dt;}
    s.particles=s.particles.filter(part=>part.life>0);
    for(const wave of s.shockwaves){wave.life-=dt;wave.radius+=360*dt;}
    s.shockwaves=s.shockwaves.filter(wave=>wave.life>0);
    s.camera+= (clamp(p.x-W*.35,0,WORLD-W)-s.camera)*Math.min(1,dt*7);
    if(b.dead&&!s.won&&mode==='playing'){s.won=true;showOverlay('won');}
  }

  function text(c,value,x,y,size=12,color='#d4e0eb',align='left') {c.fillStyle=color;c.font=`600 ${size}px "DM Sans", Arial, sans-serif`;c.textAlign=align;c.fillText(value,x,y);c.textAlign='left';}
  function background() {
    const s=state,t=s.time,cam=s.camera;
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#10192d');sky.addColorStop(.7,'#24364b');sky.addColorStop(1,'#1b2938');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#8ad4df';ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(920-cam*.035,112,43,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    ctx.fillStyle='#182339';ctx.beginPath();ctx.arc(905-cam*.035,103,42,0,Math.PI*2);ctx.fill();
    for(let layer=0;layer<3;layer++){
      const factor=[.12,.28,.48][layer],base=[480,530,580][layer],width=[125,170,220][layer];
      for(let i=-2;i<Math.ceil(WORLD/width)+3;i++){
        const bx=i*width-cam*factor; if(bx>W+width||bx<-width)continue;
        const bh=100+((i*97+layer*61)%230+230)%230;
        ctx.fillStyle=['#172337','#1a2a3e','#1c2e40'][layer];ctx.fillRect(bx,base-bh,width-12,bh);
        ctx.fillStyle=['#27384b','#2e4457','#354e5d'][layer];ctx.fillRect(bx,base-bh,width-12,3);
        for(let r=0;r<bh/24-1;r++)for(let col=0;col<4;col++){
          if((i*7+r*3+col*11)%5===0)continue;
          ctx.fillStyle=(i+r+col)%4===0?'#b0925a55':'#5c9caa33';ctx.fillRect(bx+14+col*23,base-bh+16+r*24,8,10);
        }
        if(layer===1 && i%3===0){ctx.fillStyle='#e886a077';ctx.fillRect(bx+14,base-bh+40,40,65);text(ctx,'電',bx+21,base-bh+64,21,'#ffb4d0');text(ctx,'脳',bx+21,base-bh+91,21,'#ffb4d0');}
        if(layer===2&&i%4===0){ctx.fillStyle='#51cecd77';ctx.fillRect(bx+20,base-bh+35,102,22);text(ctx,'NIGHT MARKET',bx+27,base-bh+50,10,'#a0ffeb');}
      }
    }
    ctx.strokeStyle='#8ed4ef14';ctx.lineWidth=1;
    for(let i=0;i<45;i++){const x=(i*79+t*90)%W,y=(i*113+t*270)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+15);ctx.stroke();}
  }
  function drawPlatform(p) {
    ctx.fillStyle=p.h>30?'#172331':'#273a49';ctx.fillRect(p.x,p.y,p.w,p.h);
    ctx.fillStyle='#526979';ctx.fillRect(p.x,p.y,p.w,5);ctx.fillStyle='#91c8bc';ctx.fillRect(p.x,p.y,p.w,2);
    ctx.fillStyle='#314656';ctx.fillRect(p.x,p.y+8,p.w,4);
    if(p.h>30){for(let x=p.x+15;x<p.x+p.w;x+=50){ctx.fillStyle='#263544';ctx.fillRect(x,p.y+25,35,12);ctx.fillRect(x+20,p.y+55,35,12);}ctx.fillStyle='#0d1823';ctx.fillRect(p.x,p.y+92,p.w,18);}
    else{ctx.fillStyle='#111d2a';ctx.fillRect(p.x+12,p.y+22,9,22);ctx.fillRect(p.x+p.w-21,p.y+22,9,22);}
  }
  function drawBoss(b) {
    if(b.dead)return;
    const glow=ctx.createRadialGradient(b.x+32,b.y+45,10,b.x+32,b.y+45,100);glow.addColorStop(0,'#c765ff25');glow.addColorStop(1,'#c765ff00');ctx.fillStyle=glow;ctx.fillRect(b.x-70,b.y-60,205,205);
    ctx.fillStyle='#101420';ctx.beginPath();ctx.moveTo(b.x+7,b.y+16);ctx.lineTo(b.x-12,b.y+100);ctx.lineTo(b.x+80,b.y+100);ctx.lineTo(b.x+55,b.y+16);ctx.fill();
    ctx.fillStyle=b.flash>0?'#fff':'#68458a';ctx.fillRect(b.x+7,b.y+25,50,57);
    ctx.fillStyle='#252337';ctx.fillRect(b.x+9,b.y+82,16,22);ctx.fillRect(b.x+40,b.y+82,16,22);
    ctx.fillStyle='#ac74d9';ctx.fillRect(b.x+11,b.y,44,36);ctx.fillStyle='#1c2030';ctx.fillRect(b.x+14,b.y+9,38,15);
    ctx.fillStyle='#d5ff64';ctx.fillRect(b.x+18,b.y+13,11,5);ctx.fillRect(b.x+37,b.y+13,11,5);
    ctx.fillStyle='#111827';ctx.fillRect(b.x-7,b.y+37,19,23);ctx.fillRect(b.x+54,b.y+37,19,23);
    ctx.fillStyle='#e49cff';ctx.fillRect(b.x-7,b.y+44,13,8);ctx.fillRect(b.x+60,b.y+44,13,8);
    text(ctx,'HATELA',b.x+32,b.y-19,10,'#ddafff','center');
    if(b.shield){ctx.strokeStyle='#87e9ff';ctx.lineWidth=3;ctx.globalAlpha=.6+Math.sin(state.time*20)*.2;ctx.beginPath();ctx.ellipse(b.x+32,b.y+52,60,77,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  }
  function hud() {
    const s=state,p=s.player;
    ctx.fillStyle='#101b2aeb';ctx.fillRect(22,22,280,85);ctx.fillStyle=s.char.color;ctx.fillRect(22,22,3,85);
    text(ctx,s.char.name.toUpperCase(),40,46,14,'#ecf0e7');text(ctx,'HP',40,71,9,'#8fa2b5');
    ctx.fillStyle='#303c4d';ctx.fillRect(65,61,170,10);ctx.fillStyle=p.hp>30?s.char.color:'#ff647d';ctx.fillRect(65,61,170*p.hp/100,10);text(ctx,String(p.hp),267,71,11,'#dce6e9','right');
    text(ctx,p.dashCd<=0?'DASH READY':'DASH RECHARGING',40,94,9,p.dashCd<=0?'#a6c4b7':'#71849a');
    const missionX=W-385;
    ctx.fillStyle='#101b2adf';ctx.fillRect(missionX,22,363,67);
    text(ctx,s.mission?'MISSION / DEFEAT HACKER HATELA':'MISSION / FIND THE DISTRICT RESIDENT',missionX+18,46,11,'#d4ff58');
    text(ctx,s.boss.active?'HIDEOUT REACHED · WATCH THE SHIELD':s.mission?'MOVE EAST → REACH THE HIDEOUT':'MOVE RIGHT → TALK TO RAVI',missionX+18,69,10,'#a5b7c8');
    text(ctx,`SCORE ${String(s.score).padStart(5,'0')}`,W-28,H-25,12,'#bdd0dc','right');
    text(ctx,'NEON DISTRICT / SECTOR 07',27,H-25,10,'#7d9aaf');
    const progress=clamp(p.x/(WORLD-300),0,1);ctx.fillStyle='#304353';ctx.fillRect(W/2-120,H-30,240,3);ctx.fillStyle=s.char.color;ctx.fillRect(W/2-120,H-30,240*progress,3);
    if(s.boss.active&&!s.boss.dead){
      const bx=W<900?22:340,by=W<900?120:24;
      ctx.fillStyle='#101725ed';ctx.fillRect(bx,by,430,61);text(ctx,'HACKER HATELA',bx+15,by+21,11,'#e7b7ff');
      text(ctx,s.boss.shield?'SHIELD UP':'VULNERABLE',bx+415,by+21,9,s.boss.shield?'#8ee6ff':'#d4ff58','right');
      ctx.fillStyle='#382944';ctx.fillRect(bx+15,by+34,400,10);ctx.fillStyle='#c68aff';ctx.fillRect(bx+15,by+34,400*Math.max(0,s.boss.hp/s.boss.maxHp),10);
    }
    if(s.checkpointMessage>0){const y=W<900?195:120;ctx.fillStyle='#132531e8';ctx.fillRect(W/2-160,y,320,44);text(ctx,'CHECKPOINT / HATELA’S HIDEOUT',W/2,y+27,12,'#d4ff58','center');}
    if(s.time<8&&p.x<260){ctx.fillStyle='#142334e8';ctx.fillRect(50,380,310,68);text(ctx,'WELCOME TO THE DISTRICT',68,404,11,'#d4ff58');text(ctx,'A / D to move · Space to jump · J to fire',68,430,12,'#c1d4e1');}
  }
  function render() {
    if(!state)return;
    const s=state,p=s.player;
    ctx.save();background();
    if(s.shake>0)ctx.translate(rand(-s.shake,s.shake),rand(-s.shake,s.shake));
    ctx.save();ctx.translate(-Math.round(s.camera),0);
    // City props and environmental storytelling.
    for(const x of [90,590,1390,2570,3650,4320]){
      ctx.fillStyle='#314456';ctx.fillRect(x,345,6,235);ctx.fillRect(x,342,66,5);ctx.fillStyle='#ffe5a0';ctx.fillRect(x+52,347,17,6);
      const beam=ctx.createLinearGradient(0,350,0,580);beam.addColorStop(0,'#ffe6a017');beam.addColorStop(1,'#ffe6a000');ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(x+52,350);ctx.lineTo(x-20,580);ctx.lineTo(x+140,580);ctx.lineTo(x+70,350);ctx.fill();
    }
    ctx.fillStyle='#182132';ctx.fillRect(4490,170,620,410);ctx.fillStyle='#385069';ctx.fillRect(4490,170,620,10);
    ctx.strokeStyle='#8a58a6';ctx.lineWidth=2;ctx.strokeRect(4625,235,350,60);text(ctx,'H A T E L A   S Y S T E M S',4800,272,16,'#d29bef','center');
    for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#b27ec51a':'#8bcddd18';ctx.fillRect(4530+i*80,320,44,200);}
    for(const platform of s.platforms)if(platform.x<s.camera+W+50&&platform.x+platform.w>s.camera-50)drawPlatform(platform);
    // Mark the dangerous gaps with caution stripes.
    for(const x of [1050,2190,3320]){ctx.fillStyle='#e2b65f';ctx.fillRect(x,FLOOR-8,25,8);text(ctx,'GAP',x-5,FLOOR-18,9,'#e2b65f');}
    const npcChar={coat:'#a27b59',color:'#ffdb94',hair:'#302825',type:'none'};
    drawPerson(ctx,s.npc.x+15,s.npc.y+22,1,npcChar,1,0,false);
    text(ctx,'RAVI',s.npc.x+15,s.npc.y-21,10,'#ffe1a5','center');
    const near=Math.abs(p.x-s.npc.x)<125;
    text(ctx,s.mission?(near?'[ E ] TALK':'THANK YOU, OUTLAW'):near?'[ E ] TALK':'I NEED YOUR HELP!',s.npc.x+15,s.npc.y-45+Math.sin(s.time*3)*3,11,s.mission?'#96afbd':'#d4ff58','center');
    for(const item of s.pickups)if(!item.used){const y=item.y+Math.sin(s.time*3)*4;ctx.fillStyle='#174638';ctx.fillRect(item.x-12,y-12,24,24);ctx.strokeStyle='#79efb2';ctx.strokeRect(item.x-12,y-12,24,24);ctx.fillStyle='#9effc4';ctx.fillRect(item.x-3,y-8,6,16);ctx.fillRect(item.x-8,y-3,16,6);}
    for(const e of s.enemies){if(e.dead||e.x<s.camera-70||e.x>s.camera+W+70)continue;
      const enemyChar={coat:e.flash>0?'#fff':'#785066',color:'#ff7990',hair:'#231e30',type:'carbine'};
      drawPerson(ctx,e.x+15,e.y+22,.95,enemyChar,p.x>e.x?1:-1,s.time*6);
      ctx.fillStyle='#263242';ctx.fillRect(e.x-4,e.y-12,40,3);ctx.fillStyle='#ed839e';ctx.fillRect(e.x-4,e.y-12,40*Math.max(0,e.hp/e.maxHp),3);
    }
    drawBoss(s.boss);
    if(p.inv<=0||Math.floor(s.time*16)%2===0)drawPerson(ctx,p.x+14,p.y+23,1,s.char,p.dir,p.ground&&p.vx!==0?p.walk:0,true,p.attack);
    for(const b of s.bullets){
      ctx.shadowBlur=12;ctx.shadowColor=b.color;ctx.fillStyle=b.color;
      if(b.type==='butt'){
        ctx.globalAlpha=Math.min(1,b.life*4);ctx.beginPath();ctx.ellipse(b.x+b.w/2,b.y+b.h/2,9,6,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(b.x+3,b.y+3,5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
      }else if(b.type==='headwave'){
        const dir=Math.sign(b.vx),cx=b.x+b.w/2,cy=b.y+b.h/2,angle=dir>0?0:Math.PI;
        ctx.strokeStyle=b.color;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(cx,cy,12,22,0,angle-1.4,angle+1.4);ctx.stroke();
        ctx.strokeStyle='#f4dfff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx-dir*7,cy,8,15,0,angle-1.3,angle+1.3);ctx.stroke();
      }else ctx.fillRect(b.x,b.y,b.w,b.h);
      ctx.shadowBlur=0;
    }
    for(const wave of s.shockwaves){ctx.globalAlpha=wave.life/.35;ctx.strokeStyle=wave.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(wave.x,wave.y,wave.radius,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=1;
    for(const part of s.particles){ctx.globalAlpha=Math.min(1,part.life*3);ctx.fillStyle=part.color;ctx.fillRect(part.x,part.y,part.size,part.size);}ctx.globalAlpha=1;
    ctx.restore();hud();
    // A subtle vignette keeps the action readable.
    const vignette=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.65);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#03081066');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
  function frame(time) {
    const elapsed=Math.min((time-lastTime)/1000,.1);lastTime=time;
    if(mode==='playing'){accumulator+=elapsed;while(accumulator>=1/120){update(1/120);accumulator-=1/120;}}
    else accumulator=0;
    if(mode!=='selection')render();
    window.requestAnimationFrame(frame);
  }

  const gameKeys=new Set(['a','d','w','arrowleft','arrowright','arrowup',' ','j','e','shift','escape','r']);
  document.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase();
    if(mode==='selection'||!gameKeys.has(key))return;
    // Preserve native keyboard activation of focused dialog buttons.
    if(key===' '&&(mode==='dialog'||mode==='dead'||mode==='won'||mode==='paused'))return;
    e.preventDefault();
    if(e.repeat)return;
    if(key==='escape'){if(mode==='playing')showOverlay('paused');else if(mode==='paused')retry();return;}
    if(key==='r'&&mode!=='dialog'){start(selected);return;}
    if(key==='e'){if(mode==='dialog')acceptMission();else talk();return;}
    if(mode!=='playing')return;
    keys.add(key);if(key===' '||key==='w'||key==='arrowup')jump();if(key==='shift')dash();
  });
  document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>{keys.clear();pointerFire=false;if(mode==='playing')showOverlay('paused');});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing')showOverlay('paused');});
  canvas.addEventListener('pointerdown',e=>{if(mode==='playing'){pointerFire=true;canvas.setPointerCapture(e.pointerId);canvas.focus();}});
  canvas.addEventListener('pointerup',()=>{pointerFire=false;});canvas.addEventListener('pointercancel',()=>{pointerFire=false;});
  document.querySelectorAll('[data-key]').forEach(button=>{
    const key=button.dataset.key;
    button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(mode!=='playing')return;keys.add(key);if(key===' ')jump();if(key==='shift')dash();if(key==='e')talk();});
    for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>keys.delete(key));
  });
  $('start').addEventListener('click',()=>start(selected));$('back').addEventListener('click',back);$('switch-character').addEventListener('click',back);
  $('resume').addEventListener('click',retry);$('dialog-next').addEventListener('click',acceptMission);
  $('sound').addEventListener('click',()=>{sound=!sound;$('sound').textContent=sound?'SOUND ON':'SOUND OFF';$('sound').setAttribute('aria-label',sound?'Disable sound':'Enable sound');tone(440,.12,'sine');});
  setupCards();window.requestAnimationFrame(frame);
  // Small inspection API also supports deterministic smoke tests without dependencies.
  window.NeonOutlaws={characters,start,update,render,jump,dash,fire,talk,acceptMission,retry,back,keys,get state(){return state;},get mode(){return mode;}};
})();
