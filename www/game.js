(()=> {
const canvas=document.getElementById('screen'),ctx=canvas.getContext('2d');
const overlay=document.getElementById('overlay'),title=document.getElementById('title'),message=document.getElementById('message'),startBtn=document.getElementById('start');
const levelEl=document.getElementById('level'),worldEl=document.getElementById('world'),fruitEl=document.getElementById('fruit');
let W=900,H=520,scale=1,level=1,fruits=0,running=false,paused=false,cam=0,last=0,keys={left:false,right:false,jump:false},jumpLatch=false;
const player={x:70,y:0,vx:0,vy:0,w:38,h:34,onGround:false,spawnX:70,spawnY:0};
let platforms=[],hazards=[],enemies=[],oranges=[],goal=0,world=0,worldColors=[];
const worlds=[
 ['RIVERBANK','#8ed5bd','#367b60'],['GREEN JUNGLE','#9dcf88','#467b45'],['MUDDY MARSH','#b9c58a','#657b43'],
 ['SUNSET SAVANNA','#f2bd7c','#a86a3d'],['DARK FOREST','#879c91','#3d5b4c'],['CANYON TRAIL','#e4b17c','#9b613b'],
 ['MISTY HIGHLANDS','#b6cbd0','#607f83'],['CROC COUNTRY','#91c5b0','#376c62'],['HOMEWARD BOUND','#f0d19a','#98704b']
];
function resize(){const r=canvas.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);W=canvas.width;H=canvas.height;scale=W/900;ctx.setTransform(scale,0,0,scale,0,0);W=900;H=canvas.height/scale}
addEventListener('resize',resize);resize();
function build(n){
 level=n;world=Math.floor((n-1)/11);const diff=n;
 platforms=[];hazards=[];enemies=[];oranges=[];fruits=0;cam=0;
 const ground=440;
 platforms.push({x:0,y:ground,w:360,h:100});
 let x=360;
 for(let i=0;i<7;i++){
   const gap=55+(diff%5)*8+(i%3)*12, width=125+(i%2)*25, y=ground-((i+diff)%3)*38;
   x+=gap;platforms.push({x,y,w:width,h:100});
   if(i%2===0) oranges.push({x:x+width/2,y:y-28,taken:false});
   if(i>0 && (i+diff)%3===0) hazards.push({x:x+width*.55,y:y-15,w:30,h:15});
   if(i>1 && (i+diff)%2===0) enemies.push({x:x+width*.55,y:y-29,w:34,h:27,min:x+12,max:x+width-45,dir:1,speed:1.1+diff*.018});
   x+=width;
 }
 platforms.push({x:x+65,y:ground-20,w:230,h:120});
 goal=x+230;player.x=70;player.y=ground-40;player.vx=player.vy=0;player.spawnX=70;player.spawnY=ground-40;
 worldEl.textContent='WORLD '+(world+1)+' · '+worlds[world][0];levelEl.textContent=`LEVEL ${String(n).padStart(2,'0')} / 99`;fruitEl.textContent='🍊 0';
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function draw(){
 const pal=worlds[world];rect(0,0,900,H,pal[1]);
 // layered hills
 for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#ffffff18':'#245b4530';ctx.beginPath();ctx.ellipse(i*210-(cam*.16%210),H*.63,170,90,0,0,Math.PI*2);ctx.fill()}
 ctx.save();ctx.translate(-cam,0);
 platforms.forEach(p=>{rect(p.x,p.y,p.w,p.h,pal[2]);rect(p.x,p.y,p.w,9,'#b9d88a');});
 hazards.forEach(h=>{ctx.fillStyle='#e9eee4';ctx.beginPath();ctx.moveTo(h.x,h.y+h.h);ctx.lineTo(h.x+8,h.y);ctx.lineTo(h.x+16,h.y+h.h);ctx.lineTo(h.x+24,h.y);ctx.lineTo(h.x+32,h.y+h.h);ctx.fill()});
 oranges.forEach(o=>{if(!o.taken){circle(o.x,o.y,10,'#f49b32');rect(o.x-2,o.y-14,4,6,'#4b873c')}});
 enemies.forEach(e=>{ // stylized crocodile
   rect(e.x,e.y+8,e.w,e.h-8,'#557d43');rect(e.x+e.w-7,e.y+3,10,12,'#557d43');circle(e.x+e.w-2,e.y+6,2,'#fff');circle(e.x+e.w-1,e.y+6,1,'#17251d');
 });
 // exit flag
 rect(goal-8,300,5,120,'#f7f2dc');ctx.fillStyle='#f5b942';ctx.beginPath();ctx.moveTo(goal-3,302);ctx.lineTo(goal+48,318);ctx.lineTo(goal-3,334);ctx.fill();
 // capybara
 const px=player.x,py=player.y;
 ctx.fillStyle='#9b6540';ctx.beginPath();ctx.ellipse(px+19,py+20,19,14,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#b77c50';ctx.beginPath();ctx.ellipse(px+30,py+12,12,10,0,0,Math.PI*2);ctx.fill();
 circle(px+34,py+8,2,'#201a15');circle(px+40,py+15,3,'#302018');
 rect(px+7,py+29,5,5,'#67432e');rect(px+25,py+29,5,5,'#67432e');
 ctx.restore();
 // progress bar
 rect(18,H-12,864,4,'#ffffff55');rect(18,H-12,864*Math.min(1,player.x/goal),4,'#f6bd4a');
}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function update(dt){
 const s=dt/16.67;
 if(keys.left)player.vx-=.42*s;if(keys.right)player.vx+=.42*s;
 player.vx*=Math.pow(.82,s);player.vx=Math.max(-4.5,Math.min(4.5,player.vx));
 if(keys.jump&&!jumpLatch&&player.onGround){player.vy=-10.5;jumpLatch=true;player.onGround=false}
 if(!keys.jump)jumpLatch=false;
 player.vy+=.48*s;player.vy=Math.min(12,player.vy);
 player.x+=player.vx*s;player.y+=player.vy*s;player.onGround=false;
 for(const p of platforms){if(player.x+player.w>p.x&&player.x<p.x+p.w&&player.y+player.h>=p.y&&player.y+player.h<=p.y+18&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.onGround=true}}
 player.x=Math.max(0,player.x);
 enemies.forEach(e=>{e.x+=e.dir*e.speed*s;if(e.x<e.min||e.x>e.max)e.dir*=-1;if(overlap(player,e)){if(player.vy>1&&player.y+player.h<e.y+18){player.vy=-7;e.x=e.max+100}else{player.x=player.spawnX;player.y=player.spawnY;player.vx=player.vy=0}}});
 hazards.forEach(h=>{if(overlap(player,h)){player.x=player.spawnX;player.y=player.spawnY;player.vx=player.vy=0}});
 oranges.forEach(o=>{if(!o.taken&&Math.abs(player.x+19-o.x)<25&&Math.abs(player.y+15-o.y)<28){o.taken=true;fruits++;fruitEl.textContent='🍊 '+fruits}});
 if(player.y>H+100){player.x=player.spawnX;player.y=player.spawnY;player.vx=player.vy=0}
 if(player.x>goal){running=false;if(level===99){show('YOU DID IT! 🦫','You completed all 99 levels. The capybara made it home.','PLAY AGAIN',()=>{build(1);hide();running=true})}else{show('LEVEL COMPLETE!','Nice work. Ready for the next adventure?','NEXT LEVEL',()=>{build(level+1);hide();running=true})}}
 cam=Math.max(0,Math.min(goal-650,player.x-270));
}
function loop(t){const dt=Math.min(32,t-last||16);last=t;if(running&&!paused)update(dt);draw();requestAnimationFrame(loop)}
function show(t,m,b,fn){title.textContent=t;message.textContent=m;startBtn.textContent=b;startBtn.onclick=fn;overlay.classList.remove('hidden')}
function hide(){overlay.classList.add('hidden')}
startBtn.onclick=()=>{build(1);hide();running=true};
document.getElementById('pause').onclick=()=>{if(!running)return;paused=!paused;if(paused)show('PAUSED','Take a breather.','RESUME',()=>{hide();paused=false})};
document.querySelectorAll('[data-key]').forEach(btn=>{const k=btn.dataset.key;const on=e=>{e.preventDefault();keys[k]=true},off=e=>{e.preventDefault();keys[k]=false};btn.addEventListener('pointerdown',on);btn.addEventListener('pointerup',off);btn.addEventListener('pointercancel',off);btn.addEventListener('pointerleave',off)});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=true;if(e.key==='ArrowRight'||e.key==='d')keys.right=true;if(e.key===' '||e.key==='ArrowUp'||e.key==='w')keys.jump=true});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=false;if(e.key==='ArrowRight'||e.key==='d')keys.right=false;if(e.key===' '||e.key==='ArrowUp'||e.key==='w')keys.jump=false});
build(1);requestAnimationFrame(loop);
})();