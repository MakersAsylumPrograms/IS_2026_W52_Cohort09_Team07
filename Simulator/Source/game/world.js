import * as THREE from 'three';
import W from '../world/world.json';
import {TV,TF,TREEV,TREEF,SKYV,SKYF} from './glsl.js';
const N=2048;export let HF;
const u8=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a;};
export function ground(x,z){x/=16;z/=16;const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,p=i&2047,q=(i+1)&2047,r=(j&2047)*N,s=((j+1)&2047)*N;return Math.max(0,(HF[r+p]*(1-a)+HF[r+q]*a)*(1-b)+(HF[s+p]*(1-a)+HF[s+q]*a)*b);}
function rnd(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function detail(){const S=512,R=rnd(7),out=new Uint8Array(S*S*4);
  const grad=per=>{const g=new Float32Array(per*per*2);for(let i=0;i<per*per;i++){const a=R()*6.2832;g[i*2]=Math.cos(a);g[i*2+1]=Math.sin(a);}return g;};
  const layer=(per0,oct,ridge)=>{const o=new Float32Array(S*S);let amp=.5,per=per0;for(let k=0;k<oct;k++){const g=grad(per);for(let y=0;y<S;y++){const fy=y*per/S,yi=fy|0,b=fy-yi,y1=(yi+1)%per,w=b*b*b*(b*(b*6-15)+10);for(let x=0;x<S;x++){const fx=x*per/S,xi=fx|0,a=fx-xi,x1=(xi+1)%per,u=a*a*a*(a*(a*6-15)+10);let i=(yi*per+xi)*2,j=(yi*per+x1)*2,m=(y1*per+xi)*2,n=(y1*per+x1)*2;const p=g[i]*a+g[i+1]*b,q=g[j]*(a-1)+g[j+1]*b,r=g[m]*a+g[m+1]*(b-1),s=g[n]*(a-1)+g[n+1]*(b-1);const v=(p+(q-p)*u)*(1-w)+(r+(s-r)*u)*w;o[y*S+x]+=amp*(ridge?1-Math.min(1,Math.abs(v)*2.6):v*1.5);}}amp*=.55;per*=2;if(per>S/2)break;}return o;};
  const A=layer(4,7,0),B=layer(6,5,1),C=layer(24,4,0);
  const G=40,pt=new Float32Array(G*G*3);for(let i=0;i<G*G*3;i++)pt[i]=R();
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,fx=x*G/S,fy=y*G/S,cx=fx|0,cy=fy|0;let m=9,sz=0;for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const q=(((cy+j+G)%G)*G+(cx+k+G)%G)*3,dx=cx+k+pt[q]-fx,dy=cy+j+pt[q+1]-fy,d=Math.hypot(dx,dy)/(.6+.5*pt[q+2]);if(d<m){m=d;sz=pt[q+2];}}
    const c=v=>Math.max(0,Math.min(255,v*255));out[i*4]=c(.5+A[i]*1.05);out[i*4+1]=c((B[i]-.25)*1.05);out[i*4+2]=c(.5+C[i]*1.1);out[i*4+3]=c(Math.max(0,1-m*m)*(.6+.4*sz));}
  const t=new THREE.DataTexture(out,S,S);t.wrapS=t.wrapT=1000;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
function volume(){const S=48,R=rnd(21),o=new Uint8Array(S*S*S);const wor=G=>{const p=new Float32Array(G*G*G*3);for(let i=0;i<p.length;i++)p[i]=R();return(x,y,z)=>{x*=G;y*=G;z*=G;const a=x|0,b=y|0,c=z|0;let m=9;for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=((((c+k+G)%G)*G+(b+j+G)%G)*G+(a+i+G)%G)*3,dx=a+i+p[q]-x,dy=b+j+p[q+1]-y,dz=c+k+p[q+2]-z;m=Math.min(m,dx*dx+dy*dy+dz*dz);}return 1-Math.min(1,Math.sqrt(m));};},a=wor(4),b=wor(9),c=wor(17);
  let i=0;for(let z=0;z<S;z++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){const X=x/S,Y=y/S,Z=z/S;o[i++]=Math.max(0,Math.min(255,(a(X,Y,Z)*.58+b(X,Y,Z)*.28+c(X,Y,Z)*.14)*1.45*255-28));}
  const t=new THREE.Data3DTexture(o,S,S,S);t.format=THREE.RedFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=1000;t.unpackAlignment=1;t.needsUpdate=true;return t;}
function numbers(){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='700 560px "Arial Narrow",Arial,sans-serif';for(const[i,t]of['03','21'].entries()){x.save();x.translate(256+i*512,270);x.scale(.74,1);x.fillText(t,0,0);x.restore();}const t=new THREE.CanvasTexture(c);t.flipY=true;t.anisotropy=8;return t;}
export const AIRPORT={x:7168,z:11776,y:12,dx:.5,dz:-.8660254,rx:.8660254,rz:.5,yaw:-Math.PI/6};
export async function loadWorld(step){
  await step('Unpacking the mountains',.1);
  const ds=new Response(new Blob([u8(W.h)]).stream().pipeThrough(new DecompressionStream('deflate'))),raw=new Uint8Array(await ds.arrayBuffer()),M=N*N;HF=new Float32Array(M);{const q=new Int32Array(M);for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){const z=raw[i]|raw[M+i]<<8,d=z&1?-(z+1>>1):z>>1;q[i]=d+(y&&x?q[i-1]+q[i-N]-q[i-N-1]:x?q[i-1]:y?q[i-N]:0);HF[i]=q[i]/3-60;}}
  await step('Shaping the ridges',.35);
  const nm=new Uint8Array(M*4);for(let y=0,i=0;y<N;y++){const u=((y+1)&2047)*N,d=((y-1)&2047)*N;for(let x=0;x<N;x++,i++){const gx=(HF[y*N+((x-1)&2047)]-HF[y*N+((x+1)&2047)])/32,gz=(HF[d+x]-HF[u+x])/32,l=1/Math.sqrt(gx*gx+gz*gz+1);nm[i*4]=(gx*l*.5+.5)*255;nm[i*4+1]=(gz*l*.5+.5)*255;nm[i*4+3]=255;}}
  const mk=(d,f,t)=>{const x=new THREE.DataTexture(d,N,N,f,t);x.wrapS=x.wrapT=1000;x.needsUpdate=true;return x;};
  const uH=mk(HF,THREE.RedFormat,THREE.FloatType);uH.minFilter=uH.magFilter=THREE.NearestFilter;const uN=mk(nm,THREE.RGBAFormat,THREE.UnsignedByteType);uN.minFilter=THREE.LinearMipmapLinearFilter;uN.magFilter=THREE.LinearFilter;uN.generateMipmaps=true;uN.anisotropy=8;
  await step('Painting rock, grass and snow',.55);
  const bmp=await createImageBitmap(new Blob([u8(W.b)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),uB=new THREE.Texture(bmp);uB.flipY=false;uB.wrapS=uB.wrapT=1000;uB.minFilter=THREE.LinearMipmapLinearFilter;uB.needsUpdate=true;
  const uD=detail();await step('Growing clouds',.75);const uV=volume();
  const U={uH:{value:uH},uN:{value:uN},uB:{value:uB},uD:{value:uD},uV:{value:uV},uJs:{value:null},uSun:{value:new THREE.Vector3(-.647723,.573577,-.501463)},uEye:{value:new THREE.Vector3()},uT:{value:0},uJ:{value:new THREE.Matrix4()},uJon:{value:0},uJw:{value:24},uRw:{value:numbers()},uSM:{value:null},uSMm:{value:new THREE.Matrix4()},uTa:{value:[0,1,2].map(()=>new THREE.Vector4())},uTb:{value:[0,1,2].map(()=>new THREE.Vector4())},uRange:{value:3},uQ:{value:1},uSteps:{value:28},uCl:{value:null},uRes:{value:new THREE.Vector2()}};
  // ground, drawn in patches that get bigger with distance
  const g=new THREE.InstancedBufferGeometry(),n=32,ps=[],ix=[];for(let z=0;z<=n;z++)for(let x=0;x<=n;x++)ps.push(x/n,0,z/n);for(let z=0;z<n;z++)for(let x=0;x<n;x++){const a=z*(n+1)+x,b=a+1,c=a+n+1,d=c+1;ix.push(a,c,b,b,c,d);}g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);const an=new THREE.InstancedBufferAttribute(new Float32Array(1200*3),3);an.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aN',an);
  const land=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:TV,fragmentShader:TF}));land.frustumCulled=false;
  const tg=new THREE.InstancedBufferGeometry(),tp=[];const cone=(y0,y1,r)=>{for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI/3;tp.push(0,y1,0,Math.cos(b)*r,y0,Math.sin(b)*r,Math.cos(a)*r,y0,Math.sin(a)*r);}};cone(.06,.62,1);cone(.42,1,.62);tg.setAttribute('position',new THREE.Float32BufferAttribute(tp,3));const TG=150,to=new Float32Array(TG*TG*2);for(let i=0;i<TG*TG;i++){to[i*2]=i%TG;to[i*2+1]=i/TG|0;}tg.setAttribute('aO',new THREE.InstancedBufferAttribute(to,2));tg.instanceCount=TG*TG;
  const trees=new THREE.Mesh(tg,new THREE.ShaderMaterial({uniforms:{...U,uGrid:{value:TG},uStep:{value:15}},vertexShader:TREEV,fragmentShader:TREEF,side:THREE.DoubleSide}));trees.frustumCulled=false;
  const skyM=e=>new THREE.ShaderMaterial({uniforms:{...U,uEnv:{value:e}},vertexShader:SKYV,fragmentShader:SKYF,side:THREE.BackSide,depthWrite:false});
  const sky=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),skyM(0));sky.frustumCulled=false;sky.renderOrder=5;const env=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),skyM(1));env.frustumCulled=false;
  const F=new THREE.Frustum(),PM=new THREE.Matrix4(),bx=new THREE.Box3();
  function update(cam){U.uEye.value.copy(cam.position);PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);F.setFromProjectionMatrix(PM);let c=0;const ex=cam.position.x,ez=cam.position.z,A=an.array,go=(x,z,s)=>{const dx=Math.max(x-ex,0,ex-x-s),dz=Math.max(z-ez,0,ez-z-s),d=Math.hypot(dx,dz);if(d>56000)return;bx.min.set(x,0,z);bx.max.set(x+s,3740,z+s);if(!F.intersectsBox(bx))return;if(s>512&&d<s*.5*3){const h=s/2;go(x,z,h);go(x+h,z,h);go(x,z+h,h);go(x+h,z+h,h);}else if(c<1200){A[c*3]=x;A[c*3+1]=z;A[c*3+2]=s;c++;}};const S=16384,i0=Math.floor(ex/S),j0=Math.floor(ez/S);for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)go((i0+i)*S,(j0+j)*S,S);g.instanceCount=c;an.needsUpdate=true;return c;}
  return{U,land,trees,sky,env,update};
}
export {rnd};
