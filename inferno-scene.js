/* Original canvas scenery inspired by Inferno's Mediterranean village setting. */
(() => {
  'use strict';
  const visible=(x,w,camera,width)=>x+w>camera-100&&x<camera+width+100;
  function label(c,value,x,y,size=12,color='#f7e9cb',align='left') {
    c.fillStyle=color;c.font=`700 ${size}px Arial, sans-serif`;c.textAlign=align;c.fillText(value,x,y);c.textAlign='left';
  }
  function arch(c,x,y,w,h,color) {
    c.fillStyle=color;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);
    c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.fill();
  }
  function roof(c,x,y,w) {
    c.fillStyle='#6e4538';c.fillRect(x-9,y-5,w+18,17);
    c.fillStyle='#b76040';c.beginPath();c.moveTo(x-14,y);c.lineTo(x+7,y-24);c.lineTo(x+w-7,y-24);c.lineTo(x+w+14,y);c.closePath();c.fill();
    c.strokeStyle='#e59965';c.lineWidth=2;
    for(let n=0;n<w+10;n+=15){c.beginPath();c.moveTo(x+n,y-22);c.lineTo(x+n-5,y-1);c.stroke();}
    c.fillStyle='#d78150';c.fillRect(x-12,y-2,w+24,4);
  }
  function windowFrame(c,x,y,w=40,h=60) {
    c.fillStyle='#c1aa82';c.fillRect(x-5,y-5,w+10,h+11);
    c.fillStyle='#253b39';c.fillRect(x,y,w,h);
    c.fillStyle='#406451';c.fillRect(x-10,y,w/2+6,h);c.fillRect(x+w/2+4,y,w/2+6,h);
    c.strokeStyle='#244a3d';c.lineWidth=2;
    for(let j=7;j<h;j+=8){c.beginPath();c.moveTo(x-8,y+j);c.lineTo(x+w/2-6,y+j);c.moveTo(x+w/2+6,y+j);c.lineTo(x+w+8,y+j);c.stroke();}
    c.fillStyle='#ead5ae';c.fillRect(x-12,y+h,w+24,6);
  }
  function facade(c,x,y,w,h,tint,index=0) {
    c.fillStyle=tint;c.fillRect(x,y,w,h);c.fillStyle='#00000012';c.fillRect(x+w-18,y,18,h);
    c.fillStyle='#efe2be';c.fillRect(x,y+10,w,5);
    roof(c,x,y,w);
    // Stable weathering, exposed brick, and shallow wall shadows.
    for(let j=0;j<20;j++){
      const px=x+12+(j*73+index*29)%(w-35),py=y+28+(j*61+index*7)%Math.max(30,h-55);
      c.fillStyle=j%3===0?'#f4e2ba40':'#735a3d12';c.fillRect(px,py,12+j%4*7,3+j%3);
    }
    for(let row=0;row<Math.floor((h-50)/115);row++)for(let col=0;col<Math.floor(w/100);col++)windowFrame(c,x+35+col*100,y+40+row*115,32,48);
    arch(c,x+w*.48,y+h-132,70,132,'#c0a17b');arch(c,x+w*.48+8,y+h-124,54,124,'#493f32');
    c.fillStyle='#3a342b';c.fillRect(x+w*.48+34,y+h-95,2,95);
    c.fillStyle='#b89e76';c.fillRect(x,y+h-17,w,17);
    for(let j=0;j<w;j+=39){c.fillStyle='#8b775d33';c.fillRect(x+j,y+h-17,2,17);}
  }
  function cypress(c,x,y,h=150) {
    c.fillStyle='#63593e';c.fillRect(x-3,y-20,6,25);
    c.fillStyle='#435e46';c.beginPath();c.ellipse(x,y-h/2,15,h/2,0,0,Math.PI*2);c.fill();
    c.fillStyle='#58704b';c.beginPath();c.ellipse(x-4,y-h*.55,7,h*.4,0,0,Math.PI*2);c.fill();
  }
  function pot(c,x,y) {
    c.fillStyle='#a65c3b';c.beginPath();c.moveTo(x-13,y-21);c.lineTo(x+13,y-21);c.lineTo(x+9,y);c.lineTo(x-9,y);c.closePath();c.fill();
    c.fillStyle='#d58b54';c.fillRect(x-15,y-25,30,7);
    for(let n=0;n<5;n++){c.fillStyle=n%2?'#597649':'#769155';c.beginPath();c.ellipse(x-13+n*6,y-32-n%2*9,5,12,(n-2)*.35,0,Math.PI*2);c.fill();}
  }
  function crate(c,x,y,w=60,h=60) {
    c.fillStyle='#957045';c.fillRect(x,y,w,h);c.fillStyle='#b28b56';c.fillRect(x+5,y+5,w-10,h-10);
    c.strokeStyle='#6a5036';c.lineWidth=2;
    for(let n=12;n<w-5;n+=13){c.beginPath();c.moveTo(x+n,y+5);c.lineTo(x+n,y+h-5);c.stroke();}
    c.strokeStyle='#c5a06a';c.lineWidth=6;c.strokeRect(x+4,y+4,w-8,h-8);
    c.beginPath();c.moveTo(x+6,y+h-6);c.lineTo(x+w-6,y+6);c.stroke();
    c.fillStyle='#584832';for(const [px,py] of [[7,7],[w-9,7],[7,h-9],[w-9,h-9]])c.fillRect(x+px,y+py,3,3);
  }
  function barrel(c,x,y) {
    c.fillStyle='#315d78';c.fillRect(x-20,y-60,40,58);
    c.fillStyle='#487a91';c.beginPath();c.ellipse(x,y-60,20,6,0,0,Math.PI*2);c.fill();
    c.fillStyle='#203f55';c.fillRect(x-20,y-45,40,4);c.fillRect(x-20,y-17,40,4);
    c.fillStyle='#73939d';c.fillRect(x-14,y-54,4,31);
    c.fillStyle='#23485e';c.beginPath();c.ellipse(x,y-3,20,5,0,0,Math.PI*2);c.fill();
  }
  function sandbags(c,x,y,w=120) {
    for(let row=0;row<2;row++)for(let n=0;n<Math.floor(w/34);n++){
      c.fillStyle=row?'#a2986f':'#b7ad80';c.beginPath();c.ellipse(x+16+n*34+(row?6:0),y-9-row*16,19,10,0,0,Math.PI*2);c.fill();
      c.strokeStyle='#827b57';c.lineWidth=1;c.stroke();
    }
  }
  function laundry(c,x,y,w,time) {
    c.strokeStyle='#504b3f';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y+25,x+w,y-5);c.stroke();
    for(let n=0;n<6;n++){
      const px=x+25+n*(w-45)/6,py=y+5+Math.sin(n/5*Math.PI)*10;
      c.save();c.translate(px,py);c.rotate(Math.sin(time+n)*.035);
      c.fillStyle=['#e4deca','#6c91a0','#bd8068'][n%3];c.fillRect(0,0,24,32+n%2*11);
      c.fillStyle='#ffffff22';c.fillRect(3,0,3,30);c.fillStyle='#71664b';c.fillRect(2,-2,3,6);c.fillRect(19,-2,3,6);c.restore();
    }
  }
  function chicken(c,x,y,time) {
    c.save();c.translate(x+Math.sin(time*.5+x)*17,y);c.scale(Math.cos(time*.5+x)>0?1:-1,1);
    c.strokeStyle='#ab7436';c.lineWidth=2;c.beginPath();c.moveTo(-3,-6);c.lineTo(-3+Math.sin(time*5)*3,0);c.moveTo(4,-6);c.lineTo(4-Math.sin(time*5)*3,0);c.stroke();
    c.fillStyle='#f0e4bc';c.beginPath();c.ellipse(0,-12,12,8,0,0,Math.PI*2);c.fill();c.fillRect(7,-25,8,16);
    c.fillStyle='#df6652';c.fillRect(7,-29,8,5);c.fillStyle='#dfa250';c.fillRect(15,-23,6,4);c.fillStyle='#39382b';c.fillRect(12,-24,2,2);
    c.fillStyle='#b6ae88';c.beginPath();c.moveTo(-8,-13);c.lineTo(-16,-25);c.lineTo(-15,-9);c.fill();c.restore();
  }
  function fountain(c,x,y,time) {
    c.fillStyle='#7d7c6725';c.beginPath();c.ellipse(x,y+8,150,25,0,0,Math.PI*2);c.fill();
    c.fillStyle='#a9a286';c.fillRect(x-110,y-29,220,27);c.beginPath();c.ellipse(x,y-2,110,19,0,0,Math.PI*2);c.fill();
    c.fillStyle='#e0d7b5';c.beginPath();c.ellipse(x,y-30,118,24,0,0,Math.PI*2);c.fill();
    c.fillStyle='#68a5a8';c.beginPath();c.ellipse(x,y-31,103,15,0,0,Math.PI*2);c.fill();
    c.fillStyle='#b4ac8c';c.fillRect(x-12,y-107,24,77);c.fillStyle='#dcd2af';c.fillRect(x-18,y-49,36,9);
    c.beginPath();c.ellipse(x,y-102,47,12,0,0,Math.PI*2);c.fill();c.fillRect(x-6,y-135,12,30);
    c.beginPath();c.arc(x,y-138,11,0,Math.PI*2);c.fill();
    c.strokeStyle='#b6e3ddaa';c.lineWidth=2;
    for(let n=0;n<8;n++){const side=n%2?1:-1,spread=25+n*7;c.beginPath();c.moveTo(x+side*6,y-125);c.quadraticCurveTo(x+side*spread,y-138,x+side*(spread+12),y-34+Math.sin(time*3+n)*3);c.stroke();}
  }
  function background(c,{width,height,camera,time}) {
    const sky=c.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#88bec9');sky.addColorStop(.6,'#c6d8cc');sky.addColorStop(1,'#eddfb6');c.fillStyle=sky;c.fillRect(0,0,width,height);
    const sx=width*.79-camera*.025;
    const glow=c.createRadialGradient(sx,115,10,sx,115,170);glow.addColorStop(0,'#fff4caad');glow.addColorStop(1,'#fff4ca00');c.fillStyle=glow;c.fillRect(sx-170,-55,340,340);
    c.fillStyle='#fff1c7';c.beginPath();c.arc(sx,115,30,0,Math.PI*2);c.fill();
    for(let layer=0;layer<2;layer++){
      c.fillStyle=layer?'#8faaa0':'#a6bcb0';c.beginPath();c.moveTo(0,500);
      for(let x=0;x<=width+30;x+=30)c.lineTo(x,320+layer*50+Math.sin((x+camera*.1)/230+layer*2)*52+Math.sin(x/110)*15);
      c.lineTo(width,height);c.lineTo(0,height);c.fill();
    }
    // Distant hill village and its bell tower move slowly for depth.
    c.save();c.translate(-camera*.18,0);
    for(let i=0;i<22;i++){
      const x=i*155-100,y=330+(i*47)%100;
      c.fillStyle=i%2?'#d4c6a1':'#d8ccb0';c.fillRect(x,y,130,240);roof(c,x,y,130);
      c.fillStyle='#7d8f7d';for(let n=0;n<3;n++)c.fillRect(x+18+n*34,y+28,12,23);
      if(i%2===0)cypress(c,x+137,520,135+i%3*20);
    }
    c.fillStyle='#d8c9a3';c.fillRect(780,116,77,430);c.fillStyle='#e7d8b2';c.fillRect(771,113,95,13);
    arch(c,795,143,20,51,'#596355');arch(c,826,143,20,51,'#596355');
    c.fillStyle='#ab9873';c.fillRect(789,208,60,8);c.fillStyle='#efe4c5';c.beginPath();c.arc(819,250,24,0,Math.PI*2);c.fill();
    c.strokeStyle='#6b6e5b';c.lineWidth=2;c.beginPath();c.moveTo(819,250);c.lineTo(819,234);c.moveTo(819,250);c.lineTo(831,257);c.stroke();
    roof(c,776,110,85);c.strokeStyle='#817052';c.beginPath();c.moveTo(818,84);c.lineTo(818,58);c.moveTo(811,66);c.lineTo(825,66);c.stroke();c.restore();
    // Warm drifting dust replaces the former rain effect.
    c.fillStyle='#fff3d652';
    for(let i=0;i<25;i++){const x=(i*89+time*8-camera*.2)%width,y=120+(i*97+Math.sin(time+i)*8)%390;c.fillRect(x,y,2,2);}
  }
  const buildings=[
    [20,270,500,310,'#d9bd89'],[570,230,430,350,'#d39b76'],
    [1270,190,380,390,'#d9cba3'],[1720,245,420,335,'#d2b06b'],
    [2450,215,420,365,'#c39b7f'],[2920,165,350,415,'#ddc494'],
    [3580,230,330,350,'#d8c5a1'],[3970,200,300,380,'#d6aa76']
  ];
  function world(c,s,width) {
    for(let i=0;i<buildings.length;i++){
      const [x,y,w,h,tint]=buildings[i];if(!visible(x,w,s.camera,width))continue;
      facade(c,x,y,w,h,tint,i);
      if(i%2===0)laundry(c,x+40,y+160,w-80,s.time);
      pot(c,x+25,580);pot(c,x+w-25,580);
      // Wall-mounted wrought-iron lantern.
      c.strokeStyle='#4d4d3b';c.lineWidth=3;c.beginPath();c.moveTo(x+15,y+205);c.lineTo(x+35,y+205);c.lineTo(x+35,y+217);c.stroke();
      c.fillStyle='#4d4d3b';c.fillRect(x+27,y+217,16,26);c.fillStyle='#e3c27a';c.fillRect(x+31,y+221,8,17);
    }
    // Painted route signs and familiar lane/courtyard motifs.
    for(const [x,title,sub] of [[65,'PIAZZA INFERNO','VILLAGE ENTRANCE'],[1350,'BANANA','B  >'],[2520,'APPARTAMENTI','A  >'],[3650,'ARCO','FOUNTAIN COURT  >']]){
      if(!visible(x,210,s.camera,width))continue;
      c.fillStyle='#eee3c0';c.fillRect(x,400,170,46);c.strokeStyle='#8a7753';c.lineWidth=2;c.strokeRect(x+3,403,164,40);
      label(c,title,x+85,420,13,'#615b43','center');label(c,sub,x+85,436,9,'#8d6e43','center');
    }
    for(const x of [1260,2070,3550,4280])if(visible(x,100,s.camera,width)){barrel(c,x+22,580);barrel(c,x+64,580);}
    if(visible(1650,100,s.camera,width))sandbags(c,1660,580,100);
    if(visible(4300,900,s.camera,width)){
      // The final fight opens into a sunlit fountain courtyard.
      c.fillStyle='#d0c39f';c.fillRect(4370,330,830,250);
      for(let n=0;n<9;n++){
        c.fillStyle=n%2?'#c1b38e':'#d6c9a6';c.fillRect(4370+n*95,330,92,250);
        arch(c,4390+n*95,345,60,185,'#aa9d7c');arch(c,4397+n*95,352,46,178,'#6e7260');
        c.fillStyle='#e4d8b7';c.fillRect(4370+n*95,330,95,10);
      }
      cypress(c,4400,330,165);cypress(c,5140,330,190);
      facade(c,4640,155,320,175,'#d6c299',9);
      c.fillStyle='#b36a45';c.fillRect(4695,258,210,39);label(c,'HATELA / INFERNO',4800,283,15,'#f4e6be','center');
      fountain(c,4670,571,s.time);barrel(c,5050,580);barrel(c,5092,580);sandbags(c,4340,580);
      label(c,'B',4450,460,66,'#b5613d');label(c,'>',4510,457,43,'#b5613d');
      pot(c,4995,580);
    }
    for(const x of [500,1780,2870,4210])if(visible(x,40,s.camera,width))chicken(c,x,580,s.time);
  }
  function platform(c,p) {
    if(p.h>30){
      c.fillStyle='#8e8065';c.fillRect(p.x,p.y,p.w,p.h);
      for(let row=0;row<5;row++)for(let x=p.x-30;x<p.x+p.w;x+=62){
        const px=Math.max(p.x,x+row%2*30),end=Math.min(p.x+p.w,x+row%2*30+59);
        if(end<=px)continue;c.fillStyle=['#b4a488','#a59578','#bbab8d'][row%3];c.fillRect(px,p.y+row*25+3,end-px,21);
      }
      c.fillStyle='#e2d2ad';c.fillRect(p.x,p.y,p.w,6);c.fillStyle='#6d6550';c.fillRect(p.x,p.y+7,p.w,2);
      c.fillStyle='#e9dbb9';for(let x=p.x+10;x<p.x+p.w-15;x+=33)c.fillRect(x,p.y+1,28,3);
      return;
    }
    if(p.material==='sandbags'){sandbags(c,p.x,p.y+p.h,p.w);c.fillStyle='#d0c69c';c.fillRect(p.x,p.y,p.w,4);return;}
    if(p.y<440){
      // Balcony floors and roof terraces form the upper platforming route.
      c.fillStyle='#b6a184';c.fillRect(p.x,p.y,p.w,20);c.fillStyle='#f0dfb9';c.fillRect(p.x-4,p.y,p.w+8,5);
      c.strokeStyle='#4a5548';c.lineWidth=3;c.beginPath();c.moveTo(p.x+3,p.y-30);c.lineTo(p.x+p.w-3,p.y-30);
      for(let n=5;n<p.w;n+=23){c.moveTo(p.x+n,p.y);c.lineTo(p.x+n,p.y-30);}c.stroke();
      c.fillStyle='#8b7960';c.beginPath();c.moveTo(p.x+10,p.y+20);c.lineTo(p.x+10,p.y+47);c.lineTo(p.x+38,p.y+20);c.fill();
      c.beginPath();c.moveTo(p.x+p.w-10,p.y+20);c.lineTo(p.x+p.w-10,p.y+47);c.lineTo(p.x+p.w-38,p.y+20);c.fill();
    }else{
      // Crate tops provide a lower route, including bridges above the broken lane.
      const height=580-p.y,rows=Math.max(1,Math.round(height/55)),rowHeight=height/rows;
      for(let row=0;row<rows;row++)for(let n=0;n<Math.ceil(p.w/66);n++)crate(c,p.x+n*66,p.y+row*rowHeight,Math.min(66,p.w-n*66),rowHeight);
      c.fillStyle='#d7b77b';c.fillRect(p.x,p.y,p.w,4);
    }
  }
  function zone(x) {return x<1220?'VILLAGE ENTRANCE':x<2380?'BANANA LANE':x<3510?'APARTMENT ROW':x<4370?'ARCH APPROACH':'FOUNTAIN COURT';}
  window.InfernoScene={background,world,platform,zone};
})();
