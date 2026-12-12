const $=s=>document.querySelector(s),KEY='wa-save';
const fresh=()=>({name:'Pilot',nat:'Uzbekistan',age:20,id:'WA-'+(1000+Math.random()*9000|0),money:25000,xp:0,hours:0,flights:0,land:0,earn:0,own:{'Cessna 172':{hp:100,color:'#1d7fe0'}},cur:'Cessna 172',cart:[],from:'TAS',to:'ALA',weather:'sunny',time:'day',vol:.6,music:.25,sens:1,done:[],flight:null});
let S=fresh();try{S={...S,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const ac=n=>AC.find(a=>a.name==n),ap=c=>AP.find(a=>a.code==c),usd=n=>'$'+Math.round(n).toLocaleString('en-US');
const rank=()=>['Student Pilot','Private Pilot','Commercial Pilot','First Officer','Captain','Senior Captain'][Math.min(5,S.xp/600|0)];
let mode='menu',F=null,model=null,view='menu',cam=0,yaw=0,tilt=0,zoom=1,lights=true,boarded=false,msgT=0,last=performance.now(),clock=0;
const keys=new Set,joy={x:0,y:0};
function setModel(name){if(model){World.scene.remove(model);model.traverse(o=>{o.geometry&&o.geometry.dispose()})}model=World.plane(ac(name),(S.own[name]||{}).color||'#1d7fe0');model.position.set(0,2.2*model.scale.x,1400);World.scene.add(model)}
const btn=(a,t,v='')=>`<button data-a="${a}" data-v="${v}">${t}</button>`;
const sel=(k,list,val)=>`<select data-s="${k}">${list.map(([v,t])=>`<option value="${v}" ${v==val?'selected':''}>${t}</option>`).join('')}</select>`;
const inp=(k,l,type='text',extra='')=>`<label>${l} <input data-s="${k}" type="${type}" value="${String(S[k]).replace(/[&"<]/g,'')}" ${extra}></label>`;
function note(t){$('#note')&&($('#note').textContent=t)}
const pages={
menu:()=>`<h1 style="text-align:left">FLIGHT SIMULATOR<small>WORLD AIRLINES</small></h1><p>${usd(S.money)}, ${rank()}</p><div class="menu">${btn('go','Yangi parvoz','prep')}${S.flight?btn('cont','Parvozni davom ettirish'):''}${btn('free','Erkin parvoz')}${btn('go','Karyera va missiyalar','career')}${btn('go','Samolyot do‘koni','shop')}${btn('go',`Savatcha (${S.cart.length})`,'cart')}${btn('go','Angar','hangar')}${btn('go','Aeroportlar va xarita','map')}${btn('go','Uchuvchi profili','profile')}${btn('go','Sozlamalar','settings')}${btn('exit','Chiqish')}</div>`,
shop:()=>`<h2>Samolyot do‘koni</h2><p>Balans: ${usd(S.money)}. ${btn('go',`Savatcha (${S.cart.length})`,'cart')}</p><div class="grid">${AC.map(a=>`<div class="item"><b>${a.name}</b><br>${a.maker}, ${a.seats} o‘rin<br>${a.vmax*3.6|0} km/soat, ${a.range} km<br>Yoqilg‘i ${a.fuel} kg<br>${usd(a.price)}<br>${btn('see','3D ko‘rish',a.name)}${S.own[a.name]?' Sizniki':S.cart.includes(a.name)?btn('uncart','Savatdan olish',a.name):btn('add','Savatga',a.name)}</div>`).join('')}</div>`,
cart:()=>{const t=S.cart.reduce((s,n)=>s+ac(n).price,0);return`<h2>Savatcha</h2>${S.cart.map(n=>`<p>${n}: ${usd(ac(n).price)} ${btn('uncart','O‘chirish',n)}</p>`).join('')||'<p>Savatcha bo‘sh. Do‘kondan samolyot tanlang.</p>'}<p>Jami: ${usd(t)}, balans: ${usd(S.money)}</p>${S.cart.length?btn('buy','Sotib olish'):''} ${btn('go','Do‘konga o‘tish','shop')}`},
hangar:()=>`<h2>Angar</h2><div class="grid">${Object.entries(S.own).map(([n,o])=>`<div class="item"><b>${n}</b>${n==S.cur?' (tanlangan)':''}<br>Holati ${o.hp}%<br>${btn('pick','Tanlash',n)}${btn('paint','Bo‘yash $200',n)}${o.hp<100?btn('fix','Ta’mirlash '+usd((100-o.hp)*30),n):''}${ac(n).price?btn('sell','Sotish '+usd(ac(n).price*.6),n):''}</div>`).join('')}</div>`,
map:()=>`<h2>Xarita</h2><canvas id="map" width="720" height="360"></canvas><p>Manzilni tanlash uchun nuqtani bosing.</p><label>Uchish ${sel('from',AP.map(a=>[a.code,a.city]),S.from)}</label><label>Qo‘nish ${sel('to',AP.map(a=>[a.code,a.city]),S.to)}</label>${[S.from,S.to].map(c=>{const a=ap(c);return`<p><b>${a.name} (${c})</b>, ${a.city}, ${a.country}. Koordinata ${a.lat}, ${a.lon}. Balandlik ${a.elev} m, yo‘laklar: ${a.rw}.</p>`}).join('')}<p>Masofa: ${km(ap(S.from),ap(S.to))} km (${Math.round(km(ap(S.from),ap(S.to))/1.852)} NM)</p>${btn('go','Parvozga tayyorlanish','prep')}`,
prep:()=>{const a=ac(S.cur),pax=a.kind=='p'?Math.round(a.seats*.85):0,cargo=a.kind=='c'?a.size*9000|0:pax*20;return`<h2>${S.from} → ${S.to}, ${a.name}</h2><p>Yo‘lovchi: ${pax}. Yuk va bagaj: ${cargo} kg. Yoqilg‘i: ${a.fuel} kg. Umumiy og‘irlik: ${Math.round(a.size**3*1000+pax*80+cargo+a.fuel)} kg.</p><p>Aeroport va yoqilg‘i to‘lovi: ${usd(fee())}</p><label>Ob-havo ${sel('weather',[['sunny','Quyoshli'],['cloudy','Bulutli'],['rain','Yomg‘ir'],['storm','Bo‘ron'],['fog','Tuman'],['snow','Qor'],['windy','Shamol']],S.weather)}</label>${boarded?btn('start','Kabinaga o‘tish'):btn('board',a.kind=='p'?'Yo‘lovchilarni chiqarish':'Yukni ortish')}`},
career:()=>`<h2>Karyera</h2><p>${rank()}, ${S.xp} XP. Keyingi daraja har 600 XP.</p><div class="grid">${MIS.map(m=>`<div class="item"><b>${m[0]}</b><br>${m[1]}<br>Mukofot ${usd(m[2])}${S.done.includes(m[0])?'<br>Bajarildi ✔':''}</div>`).join('')}</div>`,
profile:()=>`<h2>Uchuvchi kartasi</h2><div class="item"><b>${String(S.name).replace(/</g,'')}</b>, ${S.id}<br>${rank()}<br>Parvoz soati ${S.hours.toFixed(2)}, parvozlar ${S.flights}, qo‘nishlar ${S.land}<br>Jami daromad ${usd(S.earn)}</div>${inp('name','Ism')}${inp('nat','Millat')}${inp('age','Yosh','number')}`,
settings:()=>`<h2>Sozlamalar</h2>${inp('vol','Effektlar ovozi','range','min=0 max=1 step=.1')}${inp('music','Musiqa','range','min=0 max=1 step=.1')}${inp('sens','Boshqaruv sezgirligi','range','min=.5 max=2 step=.1')}<label>Vaqt ${sel('time',[['day','Kunduz'],['sunset','Shom'],['night','Tun'],['auto','Avtomatik']],S.time)}</label><label>Sifat ${sel('q',[[.6,'Past'],[1,'O‘rta'],[1.5,'Yuqori'],[2,'Ultra']],S.q||1)}</label>${btn('full','To‘liq ekran')} ${btn('save','Saqlash')} ${btn('load','Yuklash')} ${btn('reset','Progressni o‘chirish')}`,
bye:()=>`<h2>Xayr, kapitan!</h2><p>Progress saqlandi. Oynani yopishingiz mumkin.</p>`,
pause:()=>`<h2>Pauza</h2><div class="menu">${btn('resume','Davom etish')}${btn('quit','Saqlab, menyuga qaytish')}</div><p>W/S burun, A/D og‘ish, Q/E yaw, Shift/Ctrl yoki Z gaz, B tormoz, Space spoyler.</p>`,
pmap:()=>`<h2>${S.from} → ${S.to}</h2><canvas id="map" width="720" height="360"></canvas><p>${btn('resume','Parvozga qaytish')}</p>`,
result:r=>`<h2>${r.title}</h2><p>${r.text}</p>${btn('go','Bosh menyu','menu')}`};
const MIS=[['Birinchi parvoz','Istalgan reysni yakunlang',1000,f=>1],['Mukammal qo‘nish','Vertikal tezlik 2 m/s dan kam',2000,(f,e)=>e=='perfect'],['Tungi reys','Tunda qo‘ning',1500,()=>S.time=='night'],['Yomg‘irda qo‘nish','Yomg‘ir yoki bo‘ronda qo‘ning',2500,()=>/rain|storm/.test(S.weather)],['Uzoq reys','5000 km dan uzun yo‘nalish',4000,()=>km(ap(S.from),ap(S.to))>5000],['Yuk yetkazish','Yuk samolyotida yakunlang',3000,f=>f.a.kind=='c']];
const fee=()=>Math.round(100+ac(S.cur).size**2*150);
function show(n,arg){view=n;$('#ui').hidden=false;$('#ui').innerHTML=`<div class="panel">${pages[n](arg)}<p id="note"></p>${['menu','pause','pmap','result','bye'].includes(n)?'':btn('go','← Orqaga','menu')}</div>`;if(n=='map'||n=='pmap')drawMap()}
function drawMap(){const c=$('#map'),x=c.getContext('2d'),P=a=>[(a.lon+180)*2,(90-a.lat)*2];x.strokeStyle='#ffffff22';for(let i=0;i<720;i+=60){x.beginPath();x.moveTo(i,0);x.lineTo(i,360);x.moveTo(0,i);x.lineTo(720,i);x.stroke()}
 const a=P(ap(S.from)),b=P(ap(S.to));x.strokeStyle='#ff9d2e';x.lineWidth=2;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();
 for(const p of AP){const [px,py]=P(p);x.fillStyle=p.code==S.to?'#ff9d2e':p.code==S.from?'#3ee08f':'#fff';x.fillRect(px-3,py-3,6,6);x.fillText(p.code,px+4,py-4)}
 if(F){const k=Math.max(0,Math.min(1,(1400-F.z)/(F.D+1400)));x.font='20px sans-serif';x.fillText('✈',a[0]+(b[0]-a[0])*k-8,a[1]+(b[1]-a[1])*k+7)}
 c.onclick=e=>{if(mode!='menu')return;const r=c.getBoundingClientRect(),mx=(e.clientX-r.left)*720/r.width,my=(e.clientY-r.top)*360/r.height,d=p=>Math.hypot(P(p)[0]-mx,P(p)[1]-my),n=[...AP].sort((p,q)=>d(p)-d(q))[0];if(d(n)<20&&n.code!=S.from){S.to=n.code;boarded=false;save();show('map')}}}
function atc(t){$('#atc').textContent='ATC (simulyatsiya): '+t;Sound.say(t)}
function msg(t){$('#msg').textContent=t;msgT=3}
function begin(free,saved){const D=6000+Math.min(12000,km(ap(S.from),ap(S.to)));F=saved||newFlight(ac(S.cur),D);F.free=free;mode='fly';setModel(F.a.name);World.dest.position.z=-F.D;$('#ui').hidden=true;$('#hud').hidden=false;cam=0;yaw=tilt=0;atc(`Welcome to ${ap(S.from).name}. Start your engine.`)}
function end(title,text){mode='menu';F=null;S.flight=null;boarded=false;$('#hud').hidden=true;save();setModel(S.cur);show('result',{title,text})}
function finish(e){if(F.free)return end('Erkin parvoz yakunlandi','Xavfsiz qo‘ndingiz.');
 const d=km(ap(S.from),ap(S.to));let pay=Math.round(1500+d*.6+F.a.size*700+({perfect:2000,good:700}[F.grade]||0));const got=[];
 for(const m of MIS)if(!S.done.includes(m[0])&&m[3](F,F.grade)){S.done.push(m[0]);pay+=m[2];got.push(m[0])}
 const o=S.own[S.cur];o.hp=Math.max(0,o.hp-(F.grade=='hard'?25:3));S.money+=pay;S.earn+=pay;S.xp+=200+(d/20|0);S.hours+=d/800;S.flights++;S.land++;S.from=S.to;S.to=AP.find(a=>a.code!=S.from).code;
 end('Reys muvaffaqiyatli',`Yo‘lovchi va yuklar tushirildi. Daromad ${usd(pay)}. ${got.length?'Missiyalar: '+got.join(', '):''}`)}
const acts={
go:v=>{show(v)},see:v=>{setModel(v);note(v+' 3D modeli fonda aylanmoqda')},
add:v=>{S.cart.push(v);show('shop')},uncart:v=>{S.cart=S.cart.filter(n=>n!=v);show(view)},
buy:()=>{const t=S.cart.reduce((s,n)=>s+ac(n).price,0);if(t>S.money)return note('Mablag‘ yetmaydi. Reyslar bajarib pul ishlang.');S.money-=t;S.cart.forEach(n=>S.own[n]={hp:100,color:'#1d7fe0'});S.cart=[];show('hangar')},
pick:v=>{S.cur=v;boarded=false;setModel(v);show('hangar')},
paint:v=>{if(S.money<200)return note('Mablag‘ yetmaydi');const c=['#1d7fe0','#d9342b','#ff9d2e','#1f9d61','#6b3fa0','#111111'];S.money-=200;S.own[v].color=c[(c.indexOf(S.own[v].color)+1)%c.length];setModel(v);show('hangar')},
fix:v=>{const p=(100-S.own[v].hp)*30;if(S.money<p)return note('Mablag‘ yetmaydi');S.money-=p;S.own[v].hp=100;show('hangar')},
sell:v=>{S.money+=ac(v).price*.6;delete S.own[v];if(S.cur==v)S.cur='Cessna 172';boarded=false;setModel(S.cur);show('hangar')},
board:()=>{boarded=true;Sound.beep(880,.4);show('prep')},
start:()=>{if(S.from==S.to)return note('Boshqa manzil tanlang');if(S.own[S.cur].hp<30)return note('Avval angarda ta’mirlang');if(S.money<fee())return note('To‘lovga mablag‘ yetmaydi. Erkin parvoz bepul.');S.money-=fee();save();begin(false)},
free:()=>begin(true),
cont:()=>{const s=S.flight;S.cur=s.name;begin(s.free,{...s,a:ac(s.name)})},
resume:()=>{mode='fly';$('#ui').hidden=true},
quit:()=>{S.flight={...F,a:undefined,name:F.a.name};F=null;mode='menu';$('#hud').hidden=true;save();setModel(S.cur);show('menu')},
exit:()=>{save();show('bye')},
full:()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()},
save:()=>{save();note('Saqlandi')},load:()=>{try{S={...fresh(),...JSON.parse(localStorage.getItem(KEY))};show('settings');note('Yuklandi')}catch(e){note('Saqlangan o‘yin yo‘q')}},
reset:()=>{S=fresh();save();setModel(S.cur);show('menu')}};
$('#ui').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;Sound.init();Sound.beep();acts[b.dataset.a](b.dataset.v);save()});
$('#ui').addEventListener('change',e=>{const k=e.target.dataset.s;if(!k)return;const v=e.target.value;S[k]=['vol','music','sens','q','age'].includes(k)?+v:v;if(k=='q')World.R.setPixelRatio(S.q);if(k=='from'||k=='to'){boarded=false;show('map')}save()});
function press(k){if(mode!='fly'){if(k=='Escape'&&mode=='pause')acts.resume();if(k=='KeyM'&&view=='pmap')acts.resume();return}
 Sound.beep(500,.05);
 if(k=='KeyI'){F.on=!F.on&&F.fuel>0;msg(F.on?'Dvigatel ishga tushdi. Gazni oshiring (Shift)':'Dvigatel o‘chdi');if(F.on)atc('Cleared for takeoff.')}
 if(k=='KeyG'){if(F.air)F.gear=!F.gear;else msg('Yerda shassi yig‘ilmaydi')}
 if(k=='KeyF')F.flaps=(F.flaps+1)%3;if(k=='KeyL')lights=!lights;if(k=='KeyC'){cam=(cam+1)%5;yaw=tilt=0}
 if(k=='KeyP'){if(!F.air||F.y<50)return msg('Avtopilot 50 m dan yuqorida yonadi');F.ap=F.ap?null:{alt:F.y,spd:Math.max(F.v,F.a.stall*1.5)}}
 if(k=='KeyM'){mode='pause';show('pmap')}if(k=='Escape'){mode='pause';show('pause')}}
addEventListener('keydown',e=>{if(mode=='menu')return;if(e.code=='Space'||e.ctrlKey||e.code.startsWith('Arrow'))e.preventDefault();keys.add(e.code);if(!e.repeat)press(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());addEventListener('beforeunload',e=>{if(F)e.preventDefault()});
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{Sound.init();press(b.dataset.k);b.blur()});
document.querySelectorAll('[data-h]').forEach(b=>{b.onpointerdown=()=>keys.add(b.dataset.h);b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys.delete(b.dataset.h)});
const J=$('#joy');J.onpointerdown=J.onpointermove=e=>{if(!e.buttons)return;J.setPointerCapture(e.pointerId);const r=J.getBoundingClientRect(),c=v=>Math.max(-1,Math.min(1,v));joy.x=c((e.clientX-r.x-55)/45);joy.y=c((e.clientY-r.y-55)/45);J.firstChild.style.transform=`translate(${joy.x*35}px,${joy.y*35}px)`};
J.onpointerup=J.onpointercancel=()=>{joy.x=joy.y=0;J.firstChild.style.transform=''};
const gl=$('#gl');gl.onpointermove=e=>{if(e.buttons){yaw-=e.movementX*.006;tilt=Math.max(-.3,Math.min(1.2,tilt+e.movementY*.004))}};gl.onwheel=e=>zoom=Math.max(.4,Math.min(3,zoom+e.deltaY*.001));gl.style.touchAction='none';
function hud(){const d=Math.hypot(F.x,F.z+F.D),real=Math.round(km(ap(S.from),ap(S.to))*Math.min(1,d/(F.D+1400)));
 const items={Tezlik:(F.v*1.944|0)+' kt',Balandlik:(F.y*3.281|0)+' ft',Kurs:((F.h*57.3%360+360)%360|0)+'°',VS:(F.vs*197|0)+' fpm',Gaz:(F.thr*100|0)+'%',Dvigatel:F.on?'ON':'OFF','Yoqilg‘i':(F.fuel|0)+'%',Flaps:F.flaps,Shassi:F.gear?'tushgan':'yig‘ilgan',AP:F.ap?'ON':'OFF',Havo:S.weather,Manzil:`${S.to} ${real} km`,'Yo‘lakkacha':(d/1000).toFixed(1)+' km',Vaqt:(F.t/60|0)+':'+String(F.t%60|0).padStart(2,'0'),Aeroport:S.from};
 $('#tape').innerHTML=Object.entries(items).map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('');
 const x=$('#pfd').getContext('2d');x.save();x.translate(100,80);x.rotate(-F.r);x.translate(0,F.p*150);x.fillStyle='#2f7fd1';x.fillRect(-300,-300,600,300);x.fillStyle='#7a5230';x.fillRect(-300,0,600,300);x.fillStyle='#fff';x.fillRect(-300,-1,600,2);for(const a of[-20,-10,10,20])x.fillRect(-20,-a*2.6,40,1);x.restore();
 x.strokeStyle='#ffd400';x.lineWidth=3;x.beginPath();x.moveTo(60,80);x.lineTo(90,80);x.lineTo(100,90);x.lineTo(110,80);x.lineTo(140,80);x.stroke();x.fillStyle='#fff';x.font='bold 15px sans-serif';x.fillText(F.v*1.944|0,6,84);x.fillText(F.y*3.281|0,155,84);
 // ILS yordamchisi: yashil nuqta yo‘lak markazini ko‘rsatadi
 x.fillStyle='#3ee08f';x.fillRect(96+Math.max(-80,Math.min(80,-F.x/3)),145,8,8)}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
 World.sky(S.weather,S.time=='auto'?['day','sunset','night'][clock/90%3|0]:S.time);World.rain(dt,S.weather=='snow');
 const C=World.cam,V=THREE.Vector3;
 if(mode=='fly'){const h=k=>keys.has(k)?1:0;
  const e=step(F,{pitch:(h('KeyW')-h('KeyS')-joy.y)*S.sens,roll:(h('KeyD')-h('KeyA')+joy.x)*S.sens,yaw:h('KeyE')-h('KeyQ'),thr:Math.max(h('ShiftLeft'),h('ShiftRight'))-Math.max(h('ControlLeft'),h('ControlRight'),h('KeyZ')),brake:h('KeyB'),spoil:h('Space')},dt,{storm:6,windy:4,rain:1}[S.weather]||0);
  if(e=='liftoff'){atc('Positive climb. Retract gear.')}
  else if(e=='crash'){const o=S.own[S.cur];if(!F.free&&o){o.hp=Math.max(0,o.hp-60)}return end('Avariya','Yo‘lakka shassi tushirilgan holda, tekis va sekin (600 fpm dan kam) qo‘ning.')}
  else if(e){const atDest=Math.abs(F.z+F.D)<1600;F.grade=e;F.landed=atDest;msg({perfect:'Mukammal qo‘nish!',good:'Yaxshi qo‘nish',hard:'Qattiq qo‘nish'}[e]+(atDest?' Tormozlang (B)':''));Sound.beep(150,.4)}
  if(F.landed&&!F.air&&F.v<3)return finish();
  if(!F.air&&F.v>10&&(Math.abs(F.x)>35))return end('Yo‘lakdan chiqdingiz','Q va E bilan yo‘nalishni to‘g‘rilang.');
  if(!F.near&&F.air&&Math.hypot(F.x,F.z+F.D)<4500){F.near=true;atc(`Prepare for landing at ${ap(S.to).name}. Gear down, flaps two.`)}
  if(F.stall&&F.air){msg('STALL! Burunni tushiring, gazni oshiring');if((clock*4|0)%2)Sound.beep(900,.05)}
  model.position.set(F.x,F.y+2.2*model.scale.x,F.z);model.rotation.set(F.p,-F.h,-F.r);model.gear.visible=F.gear;model.lights.forEach(l=>l.visible=lights&&(clock*2|0)%2==0);
  msgT-=dt;if(msgT<0)$('#msg').textContent='';hud()}
 if(F){const s=model.scale.x,p=model.position,off=(x,y,z)=>new V(x,y,z).multiplyScalar(s).applyEuler(model.rotation).add(p);
  $('#hud').classList.toggle('cockpit',cam==1);model.visible=cam!=1;C.up.set(0,1,0);
  if(cam==0){const a=-F.h+yaw,d=28*s*zoom;C.position.set(p.x+Math.sin(a)*d,p.y+d*(.28+tilt*.6),p.z+Math.cos(a)*d);C.lookAt(p)}
  else if(cam==1){C.position.copy(off(0,.8,-4));C.rotation.set(F.p-tilt*.4,-F.h+yaw,-F.r,'YXZ')}
  else if(cam==2){C.position.copy(off(9*zoom,1.5,3));C.lookAt(off(0,0,-2))}
  else if(cam==3){C.position.set(110,76,Math.abs(F.z+F.D)<Math.abs(F.z)?200-F.D:200);C.lookAt(p)}
  else{C.position.set(p.x,p.y+180*zoom,p.z+1);C.lookAt(p)}}
 else if(model){model.visible=true;const s=model.scale.x,a=clock*.25+yaw;C.position.set(Math.sin(a)*24*s*zoom,(9+tilt*12)*s,1400+Math.cos(a)*24*s*zoom);C.lookAt(-6*s,2*s,1400)}
 Sound.vol=S.vol;Sound.music=S.music;Sound.update(mode=='fly'&&F.on,F?F.thr:0,mode=='fly'?F.v:0,mode=='fly'&&/rain|storm/.test(S.weather),!F);
 World.R.render(World.scene,C)}
let pct=0,ready=false;function open_(){if(ready)return;ready=true;clearInterval(timer);$('#load').hidden=true;show('menu')}
const timer=setInterval(()=>{pct+=2;$('#prog').style.width=pct+'%';$('#pct').textContent=pct+'%';if(pct>=100)open_()},60);
$('#skip').onclick=()=>{Sound.init();open_()};addEventListener('pointerdown',()=>Sound.init(),{once:true});
setModel(S.cur);World.R.setPixelRatio(S.q||1);requestAnimationFrame(loop);
