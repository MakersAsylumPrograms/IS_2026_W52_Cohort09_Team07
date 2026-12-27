import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import MESH from './meshes.json';
import {makeEngine} from './game/engine.js';
import {makeGame} from './game/game.js';
import {makeAirliner} from './game/airliner.js';
const $=i=>document.getElementById(i), {sin,cos,PI,hypot,abs,atan2,acos,asin,min,max,sqrt}=Math, rad=PI/180, clamp=(v,a,b)=>min(b,max(a,v));

/* ---------- sizes, same as the code on the ESP32 ---------- */
const FACE=[-90,-90,30,30,150,150], SIDE=[-1,1,-1,1,-1,1], JOINT=[-132,-48,-12,72,108,192], HOME=145.1, SHAFT_Z=86;
// where every part goes for a tilt. x = left/right lean, y = front/back lean, in degrees
function solve(x,y,slide=x/3){
  const p=x*rad,r=y*rad,out=[];
  for(let i=0;i<6;i++){
    const f=FACE[i]*rad,j=JOINT[i]*rad,ax=-SIDE[i]*sin(f),ay=SIDE[i]*cos(f),px=68*cos(j),py=68*sin(j);
    const sx=88.5*cos(f)+19.5*ax, sy=88.5*sin(f)+19.5*ay;
    const P=[cos(p)*px+sin(p)*sin(r)*py+slide, cos(r)*py, -sin(p)*px+cos(p)*sin(r)*py+HOME];
    const dx=P[0]-sx,dy=P[1]-sy,dz=P[2],a=50*(dx*ax+dy*ay),b=50*dz,c=dx*dx+dy*dy+dz*dz+625-22500,n=hypot(a,b);
    if(!(abs(c)<=n))return null;
    const t=atan2(b,a)-acos(c/n);
    out.push({deg:t/rad,ball:[sx+25*cos(t)*ax,sy+25*cos(t)*ay,25*sin(t)],top:P});
  }
  return out;
}

/* ---------- 3D ---------- */
const COL={ask:0x1a73c7,real:0xe0612a};
const stage=$('stage'),ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(min(devicePixelRatio,2));stage.prepend(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,10,4000);cam.up.set(0,0,1);cam.position.set(-265,-745,465);
const orb=new OrbitControls(cam,ren.domElement);orb.target.set(0,-40,112);orb.enablePan=false;orb.minDistance=450;orb.maxDistance=1800;orb.maxPolarAngle=1.62;
scene.add(new THREE.HemisphereLight(0xffffff,0x9aa6ae,2.1));const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-300,-500,900);scene.add(sun);
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,...o}),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,geo={};
for(const k in MESH){let g=new THREE.BufferGeometry();const v=new Int16Array(bytes(MESH[k][0]));g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(v,q=>q/200),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(MESH[k][1])),1));geo[k]=toCreasedNormals(g,.5);}
const add=(g,m,p=scene,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;};
const white=mat(0xf4f2ee),dark=mat(0x2b3136),grey=mat(0x7d8890),steel=mat(0xb9c0c5,{metalness:.5,roughness:.35});
add(geo.box,white);for(const x of[-70,70])for(const y of[-50,50])add(geo.foot,dark,scene,x,y,-6);
add(geo.deck,mat(0xbfd3dc,{transparent:true,opacity:.6}),scene,0,0,50);
const table=add(new THREE.CircleGeometry(520,64),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}),scene,0,0,-6.5);
const cranks=[],rods=[];
function label(t){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='#16191c';x.beginPath();x.arc(48,48,44,0,7);x.fill();x.fillStyle='#fff';x.font='600 42px system-ui,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,48,51);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.setScalar(21);return s;}
for(let k=0;k<3;k++){const g=new THREE.Group();g.rotation.z=k*120*rad;scene.add(g);add(geo.bracket,grey,g,0,0,54);
  for(const s of[-1,1]){add(new THREE.BoxGeometry(40.7,38,19.7),dark,g,s*29.75,-49,SHAFT_Z);const h=add(new THREE.CylinderGeometry(5.5,5.5,6,24),steel,g,s*19.5,-71,SHAFT_Z);
    const arm=new THREE.Group();arm.position.set(s*19.5,-73.5,SHAFT_Z);g.add(arm);const m=add(geo.crank,white,arm);m.rotation.x=PI/2;cranks.push({arm,s});
    const l=label('S'+(k*2+(s>0?2:1)));l.position.set(s*42,-104,SHAFT_Z-42);g.add(l);}}
const ballG=new THREE.SphereGeometry(5,20,14),rodG=new THREE.CylinderGeometry(1.5,1.5,150,12),endG=new THREE.CylinderGeometry(2.9,2.9,20,14);
for(let i=0;i<6;i++){const g=new THREE.Group();scene.add(g);add(rodG,steel,g);for(const s of[-1,1]){add(ballG,dark,g,0,s*75,0);add(endG,dark,g,0,s*64,0);}rods.push(g);}
const plate=add(geo.plate,mat(COL.real));
const ghost=new THREE.Group();scene.add(ghost);{const t=add(new THREE.TorusGeometry(79,1.5,10,96),new THREE.MeshBasicMaterial({color:COL.ask}),ghost,0,0,5);}
const joy=new THREE.Group();joy.position.set(0,-205,-6);scene.add(joy);add(geo.joybox,white,joy);add(geo.joylid,grey,joy,0,0,26);const stick=new THREE.Group();stick.position.set(0,0,18);joy.add(stick);{const s=add(new THREE.CylinderGeometry(4,5,20,20),dark,stick,0,0,10);s.rotation.x=PI/2;const c=add(new THREE.CylinderGeometry(12,11,6,32),dark,stick,0,0,22);c.rotation.x=PI/2;}
const setTilt=(o,x,y,slide)=>{o.rotation.set(y*rad,x*rad,0,'ZYX');o.position.set(slide,0,SHAFT_Z+HOME+9);o.position.sub(new THREE.Vector3(0,0,0));};
const UP=new THREE.Vector3(0,1,0),A=new THREE.Vector3(),B=new THREE.Vector3();
// the ball joints sit 9 mm under the plate, so the plate is placed from the joints
function placePlate(o,x,y,slide){setTilt(o,x,y,slide);const n=new THREE.Vector3(0,0,9).applyEuler(o.rotation);o.position.set(slide+n.x,n.y,SHAFT_Z+HOME+n.z);}
function pose(x,y,ax,ay){const s=solve(x,y,ax/3);if(s)s.forEach((q,i)=>{const c=cranks[i];c.arm.rotation.y=c.s>0?-q.deg*rad:PI+q.deg*rad;A.set(...q.ball);A.z+=SHAFT_Z;B.set(...q.top);B.z+=SHAFT_Z;const g=rods[i];g.position.copy(A).add(B).multiplyScalar(.5);g.quaternion.setFromUnitVectors(UP,B.clone().sub(A).normalize());});if(s)placePlate(plate,x,y,ax/3);placePlate(ghost,ax,ay,ax/3);return s;}

/* ---------- working out the real tilt from the sensor ---------- */
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const n=hypot(...a)||1;return a.map(v=>v/n);};
const NEW=()=>({up:null,level:null,e1:null,e2:null,bias:[0,0,0],sum:[0,0,0],gsum:[0,0,0],n:0,turn:null,lag:0,buf:[],last:0,mode:-1,quiet:0,want:true});
let S=NEW();
function setLevel(v){S.level=norm(v);const a=abs(S.level[0])<.8?[1,0,0]:[0,1,0];S.e1=norm(cross(cross(S.level,a),S.level));S.e2=cross(S.level,S.e1);}
function sense(d){
  if(!d.imu)return null;
  const acc=d.a.map(v=>v/8192),g=hypot(...acc),gy=d.g.map(v=>v/65.5*rad);let dt=(d.ms-S.last)/1000;S.last=d.ms;
  if(d.mode===1&&S.mode!==1){S.want=true;S.n=0;S.sum=[0,0,0];S.gsum=[0,0,0];S.buf=[];S.turn=null;}
  S.mode=d.mode;
  if(!S.up||!(dt>0&&dt<.15)){S.up=norm(acc);S.buf=[];dt=.02;}
  S.quiet=(d.mode>0&&d.mode<4&&hypot(d.x,d.y)<.15)?S.quiet+dt:0;
  if(S.quiet>.35){                                  // asked to be level and has settled
    S.sum=S.sum.map((v,i)=>v+acc[i]);S.gsum=S.gsum.map((v,i)=>v+gy[i]);S.n++;
    if(S.n>=25){S.bias=S.gsum.map(v=>v/S.n);if(S.want){setLevel(S.sum);S.want=false;S.up=norm(S.sum);}S.n=0;S.sum=[0,0,0];S.gsum=[0,0,0];}
  }else{S.n=0;S.sum=[0,0,0];S.gsum=[0,0,0];}
  const w=gy.map((v,i)=>v-S.bias[i]),c=cross(w,S.up);let u=S.up.map((v,i)=>v-c[i]*dt);
  if(g>.8&&g<1.2){const a=norm(acc);u=u.map((v,i)=>v*.98+a[i]*.02);}S.up=norm(u);
  if(!S.level)return null;
  const m=[-dot(S.up,S.e1),-dot(S.up,S.e2)],k=[sin(d.x*rad),-cos(d.x*rad)*sin(d.y*rad)];
  // the sensor can face any way round. Compare it with what the code asked for, to find its turn and the delay
  S.buf.push([k[0],k[1],m[0],m[1]]);if(S.buf.length>600)S.buf.shift();
  if(S.buf.length%25===0||S.buf.length===600&&(S.tick=(S.tick|0)+1)%25===0)fit();
  if(S.turn===null)return{raw:asin(min(1,hypot(...m)))/rad};
  const C=cos(S.turn),Z=sin(S.turn),lx=C*m[0]-Z*m[1],ly=Z*m[0]+C*m[1],p=asin(clamp(lx,-1,1)),r=asin(clamp(-ly/cos(p),-1,1));
  return{x:p/rad,y:r/rad};
}
function fit(){let best=null;const b=S.buf,N=b.length;if(N<60)return;
  for(let lag=0;lag<=30;lag++){let re=0,im=0,c=0,m=0;for(let i=lag;i<N;i++){const[k0,k1]=b[i-lag],m0=b[i][2],m1=b[i][3];re+=k0*m0+k1*m1;im+=k1*m0-k0*m1;c+=k0*k0+k1*k1;m+=m0*m0+m1*m1;}
    const q=hypot(re,im)/(sqrt(c*m)||1);if(!best||q>best.q+1e-6)best={q,lag,t:atan2(im,re),c:c/N,m:m/N};}
  if(best.c<.0009||best.m<.0004||best.q<.9)return;
  if(S.turn===null)S.turn=best.t;else{let e=best.t-S.turn;e=atan2(sin(e),cos(e));S.turn+=e*.4;}S.lag=best.lag;}

/* ---------- data in ---------- */
let since0=0,everData=false,cur=null,real=null,source='example',lastData=0,rows=[],hist=[],count=0,note='';
const MODES=['Servos off','Holding level','Moving in a circle by itself','Joystick is driving','Servos starting. Hands away'];
function line(t){
  t=t.trim();if(!t)return;
  if(!t.startsWith('D,')){if(/^[\x20-\x7e]+$/.test(t)&&source==='usb'){note=t;const b=t.match(/^BOOT (\d+)/);if(b&&+b[1]!==1&&+b[1]!==14)say(+b[1]===9?'The ESP32 restarted because its power dipped. Check the USB cable, and that nothing touches the 3V3 wire.':'The ESP32 restarted by itself (code '+b[1]+').',1);else if(b&&everData&&performance.now()-since0>6000)say('The ESP32 lost power and restarted. Check the USB cable and the 3V3 wire.',1);}return;}
  const v=t.slice(2).split(',').map(Number);if(![20,21,23].includes(v.length)||v.some(q=>!isFinite(q)))return;
  const d={ms:v[0],mode:v[1],x:v[2]/100,y:v[3]/100,sx:v[4],sy:v[5],btn:v[6],ang:v.slice(7,13).map(q=>q/10),imu:v[13],a:v.slice(14,17),g:v.slice(17,20),ver:v[20]===3?3:0,jx:(v[21]||0)/100,jy:(v[22]||0)/100};
  if(cur&&d.ms<cur.ms){S=NEW();hist=[];}                // the ESP32 restarted
  if(source==='usb'&&!lastData&&!wasAuto)say('Connected.');everData=source==='usb';cur=d;real=sense(d);lastData=performance.now();count++;
  const ok=real&&real.x!==undefined,h={t:d.ms/1000,ax:d.x,ay:d.y,rx:ok?real.x:null,ry:ok?real.y:null};hist.push(h);while(hist.length&&h.t-hist[0].t>12.5)hist.shift();
  if(source==='usb'){rows.push([d.ms,MODES[d.mode],d.x,d.y,ok?real.x.toFixed(2):'',ok?real.y.toFixed(2):'',d.sx,d.sy,d.btn,...d.ang,...d.a,...d.g].join(','));if(rows.length>180000)rows.shift();}
}

/* ---------- USB ---------- */
let port=null,writer=null,reader=null;
const say=(t,bad)=>{$('say').textContent=t;$('say').className=bad?'bad':'';};
async function connect(again){
  const auto=again&&again.getInfo?again:null;if(port){if(!auto)await close();return;}
  if(!('serial' in navigator)){say('This browser cannot use USB. Download this file and open it in Chrome or Edge on the laptop.',1);return;}
  wantOn=true;try{port=auto||await navigator.serial.requestPort();}catch(e){port=null;if(e.name!=='NotFoundError')say('USB is blocked here. Download this file and open it in Chrome or Edge on the laptop.',1);return;}
  try{await port.open({baudRate:115200,bufferSize:16384});}catch(e){port=null;if(!auto)say('The USB port is busy. Close the Serial Monitor in Arduino, then try again.',1);return;}
  try{await port.setSignals({dataTerminalReady:false,requestToSend:false});}catch(e){}
  source='usb';since0=performance.now();everData=false;S=NEW();cur=real=null;hist=[];rows=[];note='';lastData=0;$('go').textContent='Disconnect';say(auto?'Connected again. If it keeps dropping, check the USB cable and the 3V3 wire.':'Connected. Waiting for data.',!!auto);wasAuto=!!auto;
  const mine=port,since=performance.now();writer=port.writable.getWriter();const enc=new TextEncoder();
  const ask=setInterval(()=>{if(port!==mine){clearInterval(ask);return;}writer.write(enc.encode('L')).catch(()=>{});if(!lastData&&performance.now()-since>9000)say('Connected, but nothing is coming in. Upload Ayan_Joystick_Live.ino first.',1);},500);
  let text='';const dec=new TextDecoder();
  try{while(port===mine&&mine.readable){reader=mine.readable.getReader();try{for(;;){const{value,done}=await reader.read();if(done)break;text+=dec.decode(value,{stream:true});let i;while((i=text.indexOf('\n'))>=0){line(text.slice(0,i));text=text.slice(i+1);}if(text.length>4000)text='';}}catch(e){if(e.name==='NetworkError')throw e;}finally{reader.releaseLock();}}}catch(e){}
  clearInterval(ask);if(port===mine){port=null;$('go').textContent='Connect to ESP32';say('The USB connection dropped. Trying to connect again.',1);retry();}
}
let wantOn=false,wasAuto=false,trying=false;
// if the connection drops, try the same port again every second for a minute
async function retry(){if(trying)return;trying=true;for(let i=0;i<60&&wantOn&&!port;i++){await new Promise(r=>setTimeout(r,1000));if(port||!wantOn)break;try{const l=await navigator.serial.getPorts();if(l.length)connect(l[0]);}catch(e){}await new Promise(r=>setTimeout(r,250));}trying=false;}
async function close(){wantOn=false;const p=port;port=null;try{await reader?.cancel();}catch(e){}try{writer?.releaseLock();await p.close();}catch(e){}$('go').textContent='Connect to ESP32';say('Disconnected.');}
$('go').onclick=()=>connect();
const send=c=>{if(port&&writer)writer.write(new TextEncoder().encode(c)).catch(()=>{});},isOff=()=>!!(port&&cur&&cur.ver&&cur.mode===0);
const stop=()=>{if(port&&writer){send('X');say('Servos stopped. Press Start servos to carry on.');}};
$('stop').onclick=()=>{$('stop').blur();if(isOff()){send('S');say('Hands away. The servos are starting.');}else stop();};
function stopLook(){const o=isOff(),t=o?'Start servos':'Stop servos',b=$('stop');b.disabled=!port;if(b.textContent!==t){b.textContent=t;b.className=o?'start':'';}}addEventListener('keydown',e=>{if(e.code==='Space'&&port){e.preventDefault();if(!e.repeat)stop();}});
$('level').onclick=()=>{S.want=true;S.level=null;S.n=0;S.sum=[0,0,0];S.gsum=[0,0,0];say('Let go of the stick. Level is set when the plate is still.');};
$('save').onclick=()=>{if(!rows.length){say('Nothing to save yet. Connect first.',1);return;}const b=new Blob(['time_ms,doing,asked_left_right,asked_front_back,real_left_right,real_front_back,stick_x,stick_y,button,S1,S2,S3,S4,S5,S6,accel_x,accel_y,accel_z,gyro_x,gyro_y,gyro_z\n'+rows.join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='stewart_platform_data.csv';a.click();say(rows.length+' readings saved to your Downloads folder.');};

/* ---------- example movement, made up, goes through the same steps as real data ---------- */
let ex={t:0,p:[]};
function example(){
  const t=ex.t+=.02,l=t%22,e=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};let x=0,y=0,mode=1,sx=1900,sy=1880;
  if(l>1&&l<8.1){mode=2;const z=10*(e(l-1)-e(l-7)),w=e((l-2)/5)*2*PI;x=z*cos(w);y=z*sin(w);}
  else if(l>=8.1){mode=3;const q=min(1,(l-8.1)/1.5)*min(1,(22-l)/1.2),u=clamp(.95*sin(l*1.7),-1,1)*q,v=.9*sin(l*1.1+1)*q;x=15*u;y=14*v;sx=1900+u*(u>0?1756:1520);sy=1880+v*(v>0?1772:1504);}
  ex.p.push([x,y]);const D=5,q=ex.p[max(0,ex.p.length-1-D)],o=ex.p[max(0,ex.p.length-2-D)];if(ex.p.length>60)ex.p.splice(0,30);
  const k=.94,p=q[0]*k*rad,r=q[1]*k*rad,wx=(q[1]-o[1])*k*rad/.02,wy=(q[0]-o[0])*k*rad/.02,n=()=>(Math.random()-.5);
  const up=[-sin(p),cos(p)*sin(r),cos(p)*cos(r)],T=.6,rot=v=>[cos(T)*v[0]+sin(T)*v[1],-sin(T)*v[0]+cos(T)*v[1],v[2]];
  const a=rot(up).map(v=>Math.round((v+n()*.03)*8192)),g=rot([wx,wy*cos(r),-wy*sin(r)]).map(v=>Math.round(v/rad*65.5+n()*20+15)),s=solve(x,y)||[];
  line(['D',Math.round(t*1000),mode,Math.round(x*100),Math.round(y*100),Math.round(sx),Math.round(sy),0,...s.map(c=>Math.round(c.deg*10)),1,...a,...g].join(','));
}
let exT=0;

/* ---------- drawing the numbers ---------- */
const word=(v,a,b)=>v==null?'–':abs(v)<.25?'level':abs(v).toFixed(1)+'° '+(v>0?a:b);
$('servos').innerHTML=[1,2,3,4,5,6].map(i=>`<div class="sv"><b>S${i}</b><i><u id="b${i}"></u></i><span id="n${i}">0°</span></div>`).join('');
let hover=null;
function chart(id,ka,kr,pos,neg){
  const c=$(id),W=c.clientWidth,H=c.clientHeight,q=min(devicePixelRatio,2);if(c.width!==W*q||c.height!==H*q){c.width=W*q;c.height=H*q;}
  const x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,W,H);const L=34,R=8,T=10,Bm=20,now=hist.length?hist[hist.length-1].t:0,X=t=>W-R-(now-t)/12*(W-L-R),Y=v=>T+(20-v)/40*(H-T-Bm);
  x.font='12px system-ui,Arial';x.textAlign='right';x.textBaseline='middle';x.lineWidth=1;for(const v of[-15,0,15]){x.strokeStyle=v?'#e4e7ea':'#aab2b8';x.beginPath();x.moveTo(L,Y(v));x.lineTo(W-R,Y(v));x.stroke();x.fillStyle='#5b646b';x.fillText(abs(v)+'°',L-6,Y(v));}
  x.textAlign='left';x.fillText(pos,L+4,Y(15)-0+9);x.fillText(neg,L+4,Y(-15)-9);x.textBaseline='alphabetic';x.textAlign='right';x.fillText('now',W-R,H-4);x.textAlign='center';x.fillText('5 s ago',X(now-5),H-4);x.fillText('10 s ago',X(now-10),H-4);
  x.lineWidth=2;x.lineJoin='round';for(const[k,col]of[[ka,'#1a73c7'],[kr,'#e0612a']]){x.strokeStyle=col;x.beginPath();let on=false;for(const h of hist){if(h[k]==null||now-h.t>12){on=false;continue;}const a=X(h.t),b=Y(clamp(h[k],-20,20));on?x.lineTo(a,b):x.moveTo(a,b);on=true;}x.stroke();}
  if(hover&&hover.id===id&&hist.length){const t=now-(W-R-hover.x)/(W-L-R)*12,h=hist.reduce((a,b)=>abs(b.t-t)<abs(a.t-t)?b:a),a=X(h.t);x.strokeStyle='#5b646b';x.lineWidth=1;x.beginPath();x.moveTo(a,T);x.lineTo(a,H-Bm);x.stroke();const s=`asked ${word(h[ka],pos,neg)},  real ${word(h[kr],pos,neg)}`;const w=x.measureText(s).width+16,l=clamp(a-w/2,L,W-R-w);x.fillStyle='#16191c';x.beginPath();x.roundRect(l,T,w,22,5);x.fill();x.fillStyle='#fff';x.textAlign='left';x.fillText(s,l+8,T+15);}
}
for(const id of['c1','c2']){$(id).onpointermove=e=>hover={id,x:e.offsetX};$(id).onpointerleave=()=>hover=null;}
/* ---------- the flying game ---------- */
let game=null,playing=false,loading=false,gPrev=0;const keys={};
const KEYS={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'};
addEventListener('keydown',e=>{if(!playing)return;if(which==='air'&&game){if(e.code==='KeyW'||e.code==='KeyS'){keys[e.code==='KeyW'?'w':'s']=1;return;}const c={KeyC:'c',KeyF:'f',KeyR:'r',KeyG:'g',KeyB:'b'}[e.code];if(c&&!e.repeat){game.key(c);return;}}const k=KEYS[e.code];if(k){keys[k]=1;e.preventDefault();}if(e.code==='Enter'&&game&&!loading&&game.mode!=='play'&&game.mode!=='fly'&&game.mode!=='down'&&!e.repeat){e.preventDefault();game.next();}if(e.code==='Escape'||e.code==='KeyP')game?.pause();});
addEventListener('keyup',e=>{if(e.code==='KeyW')keys.w=0;if(e.code==='KeyS')keys.s=0;const k=KEYS[e.code];if(k)keys[k]=0;});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){game?.pause();game?.quiet();}});
// the ESP32 sends where the stick is, measured from its own middle
function gameInput(){const kx=(keys.r?1:0)-(keys.l?1:0),ky=(keys.d?1:0)-(keys.u?1:0),live=source==='usb'&&!!port&&performance.now()-lastData<4000&&!!cur;let x=kx,y=ky;if(live){if(!kx&&!ky){x=cur.jx;y=cur.jy;}}return{x,y,live};}
// two games share one world: the jet with the rings, and the A380
const made={};let engine=null,which='',lastMove=0;
async function openGame(w){
  if(loading)return;const on=!!w&&w!==which;playing=on;$('live').hidden=on;$('game').hidden=!on;$('level').hidden=$('save').hidden=on;
  if(which&&made[which]){made[which].pause();made[which].quiet();}
  if(on)for(const k in made)if(k!==w)made[k].show(false);
  const was=which;which=on?w:'';$('play').textContent=which==='jet'?'Back to live view':'Fly the jet';$('air').textContent=which==='air'?'Back to live view':'Fly the A380';if(!on)return;
  if(!made[w]){loading=true;$('load').hidden=false;const st=async(t,p)=>{$('lt').textContent=t;$('lb').style.width=p*100+'%';await new Promise(q=>setTimeout(q,30));};
    try{engine=engine||await makeEngine($('gv'),st);made[w]=w==='jet'?await makeGame($('gv'),gameInput,c=>send(c||'B'),st,engine):await makeAirliner($('gv'),gameInput,engine,st,(x,y)=>{const n=performance.now();if(n-lastMove>18){lastMove=n;send('T'+Math.round(x*100)+','+Math.round(y*100)+'\n');}});if(w==='air')made.air.setKeys(keys);$('load').hidden=true;}catch(e){console.error(e);$('lt').textContent='The game could not start. Use Chrome or Edge with graphics acceleration turned on.';$('lb').parentNode.hidden=true;loading=false;return;}loading=false;}
  game=made[w];gPrev=0;let sw=null;try{sw=JSON.parse(localStorage.getItem('vortexOpt')||'null');}catch(e){}game.show(true,sw&&{ud:sw.ud,lr:sw.lr});}
$('play').onclick=()=>{$('play').blur();openGame('jet');};$('air').onclick=()=>{$('air').blur();openGame('air');};
let wasLive=false;
const show={x:0,y:0,ax:0,ay:0};let rate=0,rateT=0;
function frame(now){
  requestAnimationFrame(frame);
  if(playing){stopLook();if(!game||loading)return;const gb=$('game'),gh=document.fullscreenElement?'':Math.max(420,innerHeight-gb.offsetTop)+'px';if(gb.style.height!==gh)gb.style.height=gh;const ms=gPrev?now-gPrev:16;gPrev=now;const lv=source==='usb'&&!!port&&now-lastData<4000;if(lv!==wasLive){wasLive=lv;if(game.mode!=='pause')game.ui();}const w=$('warn'),old=lv&&!cur.ver,wt=old?'The ESP32 still has the old code, so a click switches the servos off. Upload the newest Ayan_Joystick_Live.ino.':lv&&cur.mode===0?'The servos are off, so the platform will not move. Press Start servos at the top.':'';if(w.textContent!==wt)w.textContent=wt;w.hidden=!wt;game.frame(ms/1000);game.pace(ms);return;}
  if(source==='example'){if(!exT)exT=now;let n=0;while(exT<now&&n++<12){exT+=20;example();}if(exT<now)exT=now;}
  const w=stage.clientWidth,h=stage.clientHeight;if(ren.domElement.width!==Math.floor(w*ren.getPixelRatio())||ren.domElement.height!==Math.floor(h*ren.getPixelRatio())){ren.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.8?44:30;cam.updateProjectionMatrix();}
  const fresh=now-lastData<700,ok=real&&real.x!==undefined&&fresh;
  if(cur){const tx=ok?real.x:cur.x,ty=ok?real.y:cur.y;show.x+=(tx-show.x)*.5;show.y+=(ty-show.y)*.5;show.ax+=(cur.x-show.ax)*.5;show.ay+=(cur.y-show.ay)*.5;
    pose(show.x,show.y,show.ax,show.ay);const L=hypot(cur.x/15,cur.y/14)||0;stick.rotation.set(cur.y/14*.38,cur.x/15*.38,0,'ZYX');}
  orb.update();ren.render(scene,cam);
  if(now-rateT>1000){rate=count*1000/(now-rateT);count=0;rateT=now;}
  $('mode').textContent=source==='usb'&&!fresh?(lastData?'Starting, or no data':'Waiting for data'):cur?MODES[cur.mode]:'';
  $('ex').hidden=source!=='example';stopLook();$('save').disabled=source!=='usb';
  let st='';if(cur&&(fresh||source==='example'))st=!cur.imu?'Sensor not found. Check its 4 wires: 3V3, GND, SCL to 22, SDA to 21. Showing what the code asks for.':!S.level?'Sensor found. Waiting for the plate to be level.':S.turn===null?'Sensor working. Tilt the plate all the way round once, so it can find which way it faces.':source==='example'?'In this example the plate follows a little late, like a real one.':'Sensor working. The orange plate is the real one.';else if(source==='usb')st=note;if(source==='usb'&&cur&&fresh&&!cur.ver)st='The ESP32 has the old code. Upload the newest Ayan_Joystick_Live.ino.';
  $('sensor').textContent=st;
  if(source==='usb'&&!fresh)for(const i of['ax','ay','rx','ry','err','lag','joy','raw','rate'])$(i).textContent='–';
  else if(cur){$('ax').textContent=word(cur.x,'right','left');$('ay').textContent=word(cur.y,'front','back');$('rx').textContent=ok?word(real.x,'right','left'):'–';$('ry').textContent=ok?word(real.y,'front','back'):'–';
    let e=0,n=0;const lag=S.lag;for(let i=max(lag,hist.length-150);i<hist.length;i++){const a=hist[i-lag],b=hist[i];if(b.rx!=null){e+=(a.ax-b.rx)**2+(a.ay-b.ry)**2;n++;}}
    $('err').textContent=n>50?sqrt(e/n).toFixed(1)+'°':'–';$('lag').textContent=n>50?(lag*.02).toFixed(2)+' s':'–';
    const xy=[clamp(cur.x/15,-1,1),clamp(cur.y/14,-1,1)];$('dot').style.transform=`translate(${xy[0]*38}px,${xy[1]*38}px)`;$('joy').textContent=`X ${cur.sx}   Y ${cur.sy}`;
    cur.ang.forEach((a,i)=>{const b=$('b'+(i+1)),p=clamp(abs(a)/55*50,0,50);b.style.width=p+'%';b.style.left=a<0?50-p+'%':'50%';$('n'+(i+1)).textContent=Math.round(a)+'°';});
    $('raw').textContent=cur.imu?`Pull  ${cur.a.map(v=>(v/8192).toFixed(2).padStart(6)).join(' ')}  g\nTurn  ${cur.g.map(v=>(v/65.5).toFixed(0).padStart(6)).join(' ')}  °/s`:'No sensor';$('rate').textContent=Math.round(rate)+' readings a second';}
  chart('c1','ax','rx','right','left');chart('c2','ay','ry','front','back');
}
window.__t={get game(){return game},gameInput,line,get S(){return S},get cur(){return cur},get real(){return real},get hist(){return hist},solve,rows:()=>rows,cranks,rods,plate};
requestAnimationFrame(frame);
