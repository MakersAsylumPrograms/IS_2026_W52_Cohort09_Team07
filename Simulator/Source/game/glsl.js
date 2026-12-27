export const COMMON=`
uniform highp sampler2D uH; uniform sampler2D uN,uB,uD,uJs; uniform vec3 uSun,uEye; uniform float uT; uniform mat4 uJ,uSMm; uniform float uJon; uniform highp sampler2D uSM; uniform vec4 uTa[3],uTb[3]; uniform sampler2D uRw; uniform float uJw;
const float WORLD=32768.;
const vec3 SUNC=vec3(1.,.83,.62)*3.5;
float hAt(ivec2 i){return texelFetch(uH,i&2047,0).r;}
float height(vec2 p){p/=16.;vec2 i=floor(p),f=p-i;ivec2 a=ivec2(i);return mix(mix(hAt(a),hAt(a+ivec2(1,0)),f.x),mix(hAt(a+ivec2(0,1)),hAt(a+ivec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d){float y=max(d.y,0.),mu=max(dot(d,uSun),0.);
 vec3 c=mix(vec3(.60,.70,.80),vec3(.055,.155,.40),1.-exp(-y*3.4));c=mix(c,vec3(.80,.74,.66),exp(-y*9.)*(.25+.55*pow(mu,3.)));
 c+=vec3(1.,.66,.36)*pow(mu,8.)*.22+vec3(1.,.82,.6)*pow(mu,90.)*.6;return c;}
vec3 air(vec3 c,vec3 p){vec3 v=p-uEye;float d=length(v);vec3 r=v/d;float k=1./1500.,y=r.y;if(abs(y)<1e-4)y=1e-4;
 float od=.000062*exp(-max(uEye.y,0.)*k)*(1.-exp(-clamp(d*y*k,-20.,20.)))/(y*k)+d*.0000085;vec3 t=exp(-od*vec3(.72,1.,1.42));
 return c*t+sky(normalize(vec3(r.x,max(r.y,0.)+.015,r.z)))*(1.-t)*.92;}
float cover(vec2 p){p+=uT*vec2(14.,6.);float a=textureLod(uD,p/21000.,0.).r,b=textureLod(uD,p/6100.+.37,0.).r;return a*.62+b*.38;}
float cloudShade(vec3 p){vec2 q=p.xz+uSun.xz/uSun.y*(4500.-p.y);return 1.-.62*smoothstep(.535,.66,cover(q));}
float jetShade(vec3 p){if(uJon<.5)return 1.;vec3 l=(uJ*vec4(p,1.)).xyz,s=mat3(uJ)*uSun;if(abs(s.y)<.12)return 1.;float t=-l.y/s.y;if(t<-6.||t>1600.)return 1.;vec2 q=(l.xz+s.xz*t)/uJw+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;return 1.-.8*textureLod(uJs,q,clamp(t/(uJw*4.6),0.,5.)).r*exp(-t/900.);}
float shadowAt(vec3 p){vec3 q=(uSMm*vec4(p,1.)).xyz;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=(vec2(float(i&1),float(i>>1))-.5)*1.3/2048.;s+=step(q.z-.0009,textureLod(uSM,q.xy+o,0.).r);}return s*.25;}
float bore(vec3 p){float m=1e9;for(int i=0;i<3;i++){if(uTa[i].w<1.)continue;vec3 a=uTa[i].xyz,b=uTb[i].xyz-a,v=p-a;float t=clamp(dot(v,b)/dot(b,b),0.,1.);m=min(m,length(v-b*t)-uTa[i].w);}return m;}
vec2 apt(vec2 p){vec2 q=p-vec2(7168.,11776.);q-=WORLD*floor(q/WORLD+.5);return vec2(q.x*.5-q.y*.8660254,q.x*.8660254+q.y*.5);}
float woods(vec2 p,float h,float ny){vec2 ap=abs(apt(p)-vec2(0.,300.));if(ap.x<3100.&&ap.y<900.)return 0.;float n=textureLod(uD,p/1900.,0.).r,m=textureLod(uD,p/340.+.2,0.).r;return smoothstep(.47,.56,n*.72+m*.28+(ny-.86)*.35)*smoothstep(10.,34.,h)*(1.-smoothstep(950.,1400.,h+(m-.5)*420.))*smoothstep(.70,.80,ny);}
`;
export const TV=COMMON+`
attribute vec3 aN; varying vec3 vP; uniform float uRange;
void main(){vec2 g=position.xz,w=aN.xy+g*aN.z;float d=distance(w,uEye.xz);float k=clamp((d/(aN.z*uRange)-.70)/.26,0.,1.);g-=fract(g*16.)/16.*k;w=aN.xy+g*aN.z;
 vP=vec3(w.x,max(height(w),0.),w.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const TFH=`
varying vec3 vP; uniform float uQ;
vec3 bump(vec3 N,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);float x=dFdx(h),y=dFdy(h);vec3 r1=cross(b,N),r2=cross(N,a);float det=dot(a,r1);vec3 g=sign(det)*(x*r1+y*r2);return normalize(abs(det)*N-g);}
float rockH(vec3 p,vec3 w){vec2 ys=vec2(1.,1.7);vec2 a=textureGrad(uD,p.zy*ys/61.,dFdx(vP.zy)*ys/61.,dFdy(vP.zy)*ys/61.).rg*w.x+textureGrad(uD,p.xz/61.,dFdx(vP.xz)/61.,dFdy(vP.xz)/61.).rg*w.y+textureGrad(uD,p.xy*ys/61.,dFdx(vP.xy)*ys/61.,dFdy(vP.xy)*ys/61.).rg*w.z;
 float b=textureGrad(uD,p.zy*ys/17.,dFdx(vP.zy)*ys/17.,dFdy(vP.zy)*ys/17.).r*w.x+textureGrad(uD,p.xz/17.,dFdx(vP.xz)/17.,dFdy(vP.xz)/17.).r*w.y+textureGrad(uD,p.xy*ys/17.,dFdx(vP.xy)*ys/17.,dFdy(vP.xy)*ys/17.).r*w.z;return a.x*2.7+a.y*1.5+b*.55;}
// ---- runway, taxiways and apron. a = colour, w = how much of it is paved
float bx(float v,float c,float h){float f=fwidth(v)*.75+.02;return smoothstep(h+f,h-f,abs(v-c));}
float dash(float v,float per,float on){float f=min(fwidth(v)*.75,per*.5);float q=mod(v,per);return clamp((on-q)/f+.5,0.,1.)*clamp(q/f+.5,0.,1.);}
vec4 paved(vec2 a,vec3 p,float dist){float u=a.x,v=a.y,au=abs(u);if(au>3000.||v<-420.||v>1050.)return vec4(0.);
 float n1=texture(uD,a/9.).r,n2=texture(uD,a/57.).r,n3=texture(uD,a/410.).r,gr=texture(uD,a/2.3).b;
 float rw=bx(v,0.,30.)*step(au,2000.),sh=bx(v,0.,38.)*step(au,2065.),tw=bx(v,230.,12.5)*bx(u,0.,2010.);tw=max(tw,bx(v,230.,20.)*bx(u,0.,2016.)*.5);
 float con=0.,cl=0.;for(int i=0;i<3;i++){float c=i==0?1965.:i==1?1080.:340.;con=max(con,bx(au,c,14.)*bx(v,130.,104.));cl=max(cl,bx(au,c,.12)*bx(v,130.,100.));}
 float ap=bx(u,0.,980.)*bx(v,455.,185.);float hg=bx(u,1350.,230.)*bx(v,400.,130.);float lk=bx(au,560.,16.)*bx(v,260.,40.);lk=max(lk,bx(u,1350.,16.)*bx(v,260.,40.));float road=bx(v,800.,5.)*bx(u,0.,1500.);float park=bx(u,0.,420.)*bx(v,900.,70.);
 float cov=max(max(max(rw,sh),max(tw,con)),max(max(ap,hg),max(lk,max(road,park))));if(cov<.003)return vec4(0.);
 vec3 asph=vec3(.075,.077,.08)*(.72+.5*n1)*(.8+.4*n2)*(.85+.3*gr);vec3 conc=vec3(.245,.243,.235)*(.82+.3*n2)*(.9+.2*gr);
 float jt=max(bx(mod(u,7.5),0.,.035),bx(mod(v,7.5),0.,.035))*exp(-dist/160.);conc*=1.-.45*jt;conc*=.94+.08*fract(sin(dot(floor(a/7.5),vec2(12.9,78.2)))*437.5);
 vec3 c=mix(asph*1.25,conc,max(ap,hg));c=mix(c,asph*(1.05+.5*(n3-.5)),max(road,park));float seams=bx(mod(v+3.75,7.5),3.75,.03)*exp(-dist/120.);
 if(sh>.01){vec3 r=asph*(1.+.55*(n3-.5))*(1.-.4*seams);r=mix(asph*.72,r,rw);
  // tyre marks where planes touch down
  float td=smoothstep(1980.,1800.,au)*smoothstep(900.,1500.,au);float tr=(exp(-pow((abs(v)-6.2)/2.2,2.))+.55*exp(-pow(v/2.6,2.))+.4*exp(-pow((abs(v)-3.)/1.2,2.)))*td;tr*=.55+.9*texture(uD,vec2(u/900.,v/3.1)).r;r=mix(r,vec3(.022),clamp(tr*.85,0.,.9)*rw);
  float w=0.,e=2000.-au;                                   // e = distance from the end of the runway
  w=max(w,bx(v,0.,.45)*dash(u+15.,50.,30.)*step(110.,e));w=max(w,bx(abs(v),28.6,.45)*step(3.,e));w=max(w,bx(e,2.,.9)*bx(v,0.,29.));
  float sv=abs(v);if(e<40.)w=max(w,bx(e,22.,15.)*step(1.6,sv)*step(sv,27.4)*dash(sv-1.8,3.45,1.8));
  float q0=bx(e,412.,30.)*bx(sv,14.,4.5);w=max(w,q0);
  for(int i=0;i<4;i++){float ed=i==0?172.:i==1?322.:i==2?622.:772.;int nb=i==0?3:i==1?2:i==2?2:1;for(int k=0;k<nb;k++)w=max(w,bx(e,ed,11.25)*bx(sv,10.4+float(k)*3.3,.9));}
  if(e>44.&&e<72.){vec2 t=vec2(u<0.?v:-v,e-46.)/vec2(26.,22.);t.x+=.5;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)w=max(w,textureGrad(uRw,vec2(t.x*.5+(u<0.?0.:.5),t.y),dFdx(a)/vec2(52.,22.),dFdy(a)/vec2(52.,22.)).r);}
  w*=(.80+.2*n1)*(1.-.75*clamp(tr,0.,1.))*(.84+.16*n2);r=mix(r,vec3(.80,.80,.78),w*rw);
  float yb=(1.-step(au,2000.))*bx(mod(u+sv*.8,30.),15.,1.2);r=mix(r,vec3(.62,.44,.06),yb*step(sv,30.));c=mix(c,r,sh);}
 float y=0.;y=max(y,bx(v,230.,.14)*bx(u,0.,1970.));y=max(y,cl);y=max(y,bx(au,560.,.14)*bx(v,300.,70.));y=max(y,bx(u,1350.,.14)*bx(v,290.,60.));y=max(y,bx(v,372.,.14)*bx(u,0.,940.));
 if(v>372.&&v<642.){float g=mod(u+55.,110.)-55.;y=max(y,bx(g,0.,.14)*step(au,890.));float wl=bx(abs(g),47.,.12)*step(470.,v)*step(au,950.);c=mix(c,vec3(.7),wl*.8);c=mix(c,vec3(.55,.08,.05),bx(v,630.,.15)*bx(g,0.,44.)*.8);float oil=smoothstep(.55,.8,texture(uD,a/31.).r)*exp(-pow(g/14.,2.))*smoothstep(500.,560.,v);c*=1.-.45*oil;}
 float hold=0.;for(int i=0;i<4;i++)hold=max(hold,bx(v,98.+float(i)*.9,.16)*(i<2?1.:dash(u,1.8,.9)));y=max(y,hold*con);c=mix(c,vec3(.72,.50,.05),clamp(y,0.,1.)*.92*(1.-rw));
 c=mix(c,vec3(.75),bx(mod(v,2.),0.,1.)*0.);if(park>.5)c=mix(c,vec3(.6),bx(mod(u,2.8),0.,.06)*step(.5,fract((v-830.)/18.)+.12)*exp(-dist/500.));c=mix(c,vec3(.7),road*bx(v,800.,.08)*dash(u,9.,3.));
 return vec4(c,cov);}
vec3 ground(vec3 p,vec3 N,float h,float dist,out vec3 Nn){
 vec4 d1=texture(uD,p.xz/13.),d2=texture(uD,p.xz/83.),d3=texture(uD,p.xz/640.);vec4 bk=texture(uB,(p.xz/16.+.5)/2048.);
 vec3 w=pow(abs(N),vec3(5.));w/=w.x+w.y+w.z;vec2 ys=vec2(1.,1.7);
 vec4 r1=texture(uD,p.zy*ys/61.)*w.x+texture(uD,p.xz/61.)*w.y+texture(uD,p.xy*ys/61.)*w.z,r2=texture(uD,p.zy*ys/9.)*w.x+d1*w.y+texture(uD,p.xy*ys/9.)*w.z,r3=texture(uD,p.zy*ys/420.)*w.x+d3*w.y+texture(uD,p.xy*ys/420.)*w.z;
 float ny=N.y+(d2.r-.5)*.16;
 float strat=sin((p.y+r3.r*170.+p.x*.05)*.085)*.5+.5;
 vec3 rock=mix(vec3(.155,.145,.135),vec3(.325,.29,.25),clamp(r1.r*.75+r3.r*.75-.32+strat*.16,0.,1.))*(.55+.75*r1.g)*(.75+.5*r2.r);
 vec3 grass=mix(vec3(.085,.115,.032),vec3(.235,.225,.085),clamp(d3.r*1.5-.35+(d2.r-.5)*.8+h/2600.,0.,1.))*(.68+.64*d1.b);grass=mix(grass,vec3(.07,.13,.03),bk.b*smoothstep(700.,100.,h)*.8);
 vec3 scree=mix(vec3(.25,.23,.205),vec3(.36,.33,.29),d1.r)*(.7+.6*d1.g);
 vec3 c=mix(rock,scree,smoothstep(.70,.80,ny));c=mix(c,grass,smoothstep(.77,.87,ny+(d2.g-.5)*.12)*(1.-smoothstep(1350.,2100.,h+(d3.r-.5)*900.)));
 float F=woods(p.xz,h,N.y);float can=texture(uD,p.xz/47.).a;vec3 tree=mix(vec3(.012,.026,.011),vec3(.055,.085,.030),can)*(.75+.5*d3.r);c=mix(c,tree,F*.95);
 c=mix(vec3(.36,.31,.225)*(.8+.4*d1.r),c,smoothstep(3.,14.,h+(d2.r-.5)*10.));
 float sn=smoothstep(1750.,2050.,h+(d3.r-.5)*560.+(d2.r-.5)*170.+(N.y-.8)*650.)*smoothstep(.52,.70,ny+(r1.r-.5)*.25);c=mix(c,vec3(.80,.84,.90)*(.93+.1*d1.b),sn);
 float amp=mix(1.,.25,sn);float fade=1./(1.+dist*dist/9e6);Nn=bump(N,p,(d2.r*1.6+d1.r*.2+can*5.*F)*amp*fade);float rk=(1.-smoothstep(.75,.9,ny))*amp*fade;if(rk>.01){vec3 a=dFdx(p),b=dFdy(p);float h0=rockH(p,w);float x=(rockH(p+a,w)-h0)*rk,y=(rockH(p+b,w)-h0)*rk;vec3 q1=cross(b,Nn),q2=cross(Nn,a);float det=dot(a,q1);Nn=normalize(abs(det)*Nn-sign(det)*(x*q1+y*q2));}return c;}
vec3 lightUp(vec3 c,vec3 N,vec3 G,vec3 p,float sh,float ao){float nl=max(dot(N,uSun),0.);vec3 amb=mix(vec3(.20,.19,.15),vec3(.38,.50,.74),N.y*.5+.5)*ao;amb+=vec3(.30,.22,.13)*max(dot(G,normalize(vec3(-uSun.x,.3,-uSun.z))),0.)*.35*ao;return c*(SUNC*nl*sh+amb);}
vec4 bakeAt(vec2 p){return texture(uB,(p/16.+.5)/2048.);}
vec3 normAt(vec2 p){vec2 n=texture(uN,(p/16.+.5)/2048.).rg*2.-1.;return normalize(vec3(n.x,sqrt(max(.02,1.-dot(n,n))),n.y));}
`;
export const TF=COMMON+TFH+`void main(){vec3 p=vP;float dist=distance(p,uEye);float h=height(p.xz);vec4 bk=bakeAt(p.xz);float tb=bore(p);if(tb<0.)discard;float cs=cloudShade(p)*jetShade(p)*shadowAt(p);vec3 col;
 if(h>0.){vec3 N=normAt(p.xz),Nn;vec3 a=ground(p,N,h,dist,Nn);vec2 aq=apt(p.xz);vec4 pv=paved(aq,p,dist);if(abs(aq.x)<2960.&&aq.y>-450.&&aq.y<1050.){vec3 lawn=mix(vec3(.085,.125,.035),vec3(.17,.185,.07),texture(uD,aq/190.).r)*(.72+.5*texture(uD,aq/7.).b)*(.92+.16*step(.5,fract(aq.x/36.)));a=mix(a,lawn,.85);Nn=normalize(mix(Nn,vec3(0.,1.,0.),.8));}a=mix(a,pv.rgb,pv.a);Nn=normalize(mix(Nn,vec3(0.,1.,0.),pv.a*.97));col=lightUp(a,Nn,N,p,bk.r*cs,bk.g);if(pv.a>.1){vec3 V=normalize(uEye-p),H2=normalize(uSun+V);float fz=pow(1.-max(V.y,0.),5.);col+=(sky(reflect(-V,vec3(0.,1.,0.)))*fz*.30+SUNC*pow(max(H2.y,0.),60.)*.16*bk.r*cs)*pv.a;}float wet=1.-smoothstep(0.,3.5,h);col*=1.-.45*wet;}
 else{vec3 V=normalize(p-uEye);float rf=1./(1.+dist*.0015);vec2 a=texture(uD,p.xz/37.+uT*vec2(.021,.013)).rb+texture(uD,p.zx/13.-uT*vec2(.031,.017)).br+texture(uD,p.xz/171.+uT*vec2(.006,-.008)).rb-1.5;vec3 N=normalize(vec3(a.x*.20*rf,1.,a.y*.20*rf));
  vec3 R=reflect(V,N);R.y=abs(R.y);R=normalize(R+vec3(0.,.004,0.));vec3 rc=sky(R);
  float t=14.;for(int i=0;i<26;i++){vec3 q=p+R*t;if(q.y>3750.)break;float g=height(q.xz);if(q.y<g){vec3 gn=normAt(q.xz);vec4 gb=bakeAt(q.xz);vec3 gc=mix(vec3(.10,.115,.055),vec3(.25,.23,.20),smoothstep(.85,.72,gn.y));gc=mix(gc,vec3(.035,.055,.025),woods(q.xz,g,gn.y));gc=mix(gc,vec3(.8,.84,.9),smoothstep(1750.,2050.,g)*smoothstep(.55,.7,gn.y));rc=air(lightUp(gc,gn,gn,q,gb.r,gb.g),q);break;}t*=1.27;}
  float fr=.02+.98*pow(1.-max(dot(-V,N),0.),5.);vec3 dp=mix(vec3(.055,.17,.155),vec3(.008,.036,.052),smoothstep(0.,26.,-h))*(.35+.75*bk.r*cs);col=mix(dp,rc,clamp(fr,0.,1.));
  vec3 Hh=normalize(uSun-V);col+=SUNC*pow(max(dot(N,Hh),0.),mix(90.,420.,rf))*bk.r*cs*1.5;
  float foam=smoothstep(-2.2,-.1,h+sin(uT*.8+texture(uD,p.xz/60.).r*9.)*.7)*texture(uD,p.xz/17.).g;col=mix(col,vec3(.75,.78,.78)*(.25+.8*bk.r*cs),foam*.75);}
 gl_FragColor=vec4(air(col,p),1.);}`;
export const TREEV=COMMON+`
attribute vec2 aO; varying vec3 vP,vC,vN2; varying float vS; uniform float uGrid,uStep;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 c=floor(uEye.xz/uStep);vec2 id=aO+floor((c-aO)/uGrid+.5)*uGrid;vec2 m=mod(id,2048.);vec2 j=vec2(hh(m),hh(m+17.3));vec2 w=(id+j)*uStep;float h=height(w);float e=8.;vec3 N=normalize(vec3(height(w-vec2(e,0.))-height(w+vec2(e,0.)),2.*e,height(w-vec2(0.,e))-height(w+vec2(0.,e))));
 float d=distance(w,uEye.xz),R=uGrid*uStep*.5;float f=woods(w,h,N.y);float s=step(hh(m+5.1)*.9+.08,f)*(1.-smoothstep(R*.72,R*.97,d))*step(12.,bore(vec3(w.x,h,w.y)));float k=(11.+13.*hh(m+9.7));float an=hh(m+3.3)*6.28;vec2 q=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xz;
 vec3 P=vec3(w.x,h-1.,w.y)+vec3(q.x*k*.21,position.y*k,q.y*k*.21)*s;vP=P;vS=position.y;vN2=normalize(vec3(q.x,.55,q.y));vC=mix(vec3(.016,.036,.014),vec3(.058,.088,.030),hh(m+1.9));gl_Position=s<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(P,1.);}`;
export const TREEF=COMMON+`varying vec3 vP,vC,vN2;varying float vS;
void main(){vec3 N=normalize(vN2);vec4 bk=texture(uB,(vP.xz/16.+.5)/2048.);float sh=bk.r*cloudShade(vP)*shadowAt(vP);float nl=max(dot(N,uSun)*.8+.2,0.);vec3 c=vC*(.45+.9*vS)*(SUNC*nl*sh+vec3(.30,.42,.62)*bk.g*(.35+.75*vS));gl_FragColor=vec4(air(c,vP),1.);}`;
export const SKYV=`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`;
export const SKYF=COMMON+`varying vec3 vD;uniform sampler2D uCl;uniform vec2 uRes;uniform float uEnv;
void main(){vec3 d=normalize(vD);if(d.y<-.002&&uEnv>.5){gl_FragColor=vec4(vec3(.17,.18,.13)*(1.+.5*max(dot(normalize(d.xz+1e-4),-normalize(uSun.xz)),0.)),1.);return;}
 vec3 c=sky(d);float mu=dot(d,uSun);
 float ci=smoothstep(.45,.8,texture(uD,d.xz/(d.y+.12)*.16+vec2(uT*.0006,0.)).r*.6+texture(uD,d.xz/(d.y+.12)*vec2(.09,.42)).b*.4)*smoothstep(.03,.3,d.y);c=mix(c,vec3(.95,.93,.92)*(.75+.6*pow(max(mu,0.),6.)),ci*.34);float T=1.;
 if(uEnv<.5){vec4 q=vec4(0.);vec2 u=gl_FragCoord.xy/uRes,e=1.6/uRes*2.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)q+=texture(uCl,u+vec2(x,y)*e*.62)*(x==0?2.:1.)*(y==0?2.:1.)/16.;c=q.rgb+c*q.a;T=q.a;}
 c+=vec3(1.,.88,.7)*smoothstep(.99990,.99996,mu)*70.*T*T;gl_FragColor=vec4(c,1.);}`;
export const CLOUDV=`varying vec3 vD;uniform mat4 uInv;void main(){vec4 a=uInv*vec4(position.xy,1.,1.);vD=a.xyz/a.w;gl_Position=vec4(position.xy,0.,1.);}`;
export const CLOUDF=COMMON+`varying vec3 vD;uniform highp sampler3D uV;uniform float uSteps;
float dens(vec3 p,bool fine){float h=(p.y-4500.)/1600.;if(h<0.||h>1.)return 0.;float c=cover(p.xz);float b=smoothstep(0.,.12,h)*(c-.515-.17*h*h)*7.;if(b<=0.)return 0.;vec3 q=(p+vec3(uT*14.,0.,uT*6.))/2300.;float n=textureLod(uV,q,0.).r;if(fine)n=n*.68+textureLod(uV,q*4.3,0.).r*.32;return clamp(b-(1.-n)*1.05,0.,1.);}
void main(){vec3 d=normalize(vD-uEye);float T=1.;vec3 L=vec3(0.);float mu=dot(d,uSun);
 if(d.y>.012){float t0=(4500.-uEye.y)/d.y,t1=(6100.-uEye.y)/d.y;t1=min(t1,t0+9000.);if(t0<80000.){float st=(t1-t0)/uSteps,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float t=t0+st*j;float ph=.62+1.7*pow(max(mu,0.),10.)+.35*max(mu,0.);
  for(float i=0.;i<uSteps;i++){vec3 p=uEye+d*t;float q=dens(p,t<32000.);if(q>.004){float s=dens(p+uSun*170.,false)*1.+dens(p+uSun*480.,false)*1.9;float li=exp(-s*1.25)*.84+.16*exp(-s*.25);float hh=(p.y-4500.)/1600.;vec3 e=SUNC*.46*li*ph+mix(vec3(.38,.44,.54),vec3(.60,.70,.86),hh)*.66;float a=1.-exp(-q*st*.0105);L+=T*a*e;T*=1.-a;if(T<.02)break;}t+=st;}
  float fd=exp(-t0/30000.);vec3 sk=sky(d);L=mix(sk*(1.-T),L,fd);}}gl_FragColor=vec4(L,T);}`;
export const PV=`attribute vec4 aP,aC;attribute vec3 aK;varying vec2 vU;varying vec4 vC;varying vec3 vK;varying vec3 vW;void main(){vU=position.xy*2.;vC=aC;vK=aK;float a=aK.y;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;vec4 v=viewMatrix*vec4(aP.xyz,1.);v.xy+=q*aP.w*2.;gl_Position=aC.a<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v;}`;
export const PF=`uniform sampler2D uD;varying vec2 vU;varying vec4 vC;varying vec3 vK;void main(){float r=length(vU);if(r>1.)discard;float n=texture2D(uD,vU*.17+vK.z).r;float a;vec3 c=vC.rgb;
 if(vK.x<.5){a=smoothstep(1.,.15,r+(n-.5)*1.1)*vC.a;c*=.55+.55*(vU.y*.5+.5)+.5*(n-.4);gl_FragColor=vec4(c*a,a);}
 else if(vK.x<1.5){a=smoothstep(1.,.0,r+(n-.5)*1.3)*vC.a;c=c*(.35+2.4*a*a);gl_FragColor=vec4(c*a,a*.35);}
 else{a=pow(1.-r,2.4)*vC.a;gl_FragColor=vec4(c*a,0.);}}`;
export const QV=`varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const DOWN=`varying vec2 vU;uniform sampler2D uA;uniform vec2 uP;uniform float uFirst;vec3 g(vec2 o){vec3 c=min(texture2D(uA,vU+o*uP).rgb,vec3(40.));if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.15,2.6,l);}return c;}
void main(){vec3 c=g(vec2(0.))*.25+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,-2.))+g(vec2(0.,2.)))*.0625;gl_FragColor=vec4(c,1.);}`;
export const UPS=`varying vec2 vU;uniform sampler2D uA,uB2;uniform vec2 uP;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(uA,vU+vec2(x,y)*uP).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;gl_FragColor=vec4(c+texture2D(uB2,vU).rgb,1.);}`;
export const OUT=`varying vec2 vU;uniform sampler2D uA,uB2;uniform float uBoost,uHurt,uTime,uFade;uniform vec2 uS;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec2 q=vU-.5;vec3 c=vec3(0.);float w=0.;if(uBoost>.02){for(int i=0;i<7;i++){float k=1.-float(i)*.011*uBoost*smoothstep(.12,.7,length(q));c+=texture2D(uA,.5+q*k).rgb;}c/=7.;}else c=texture2D(uA,vU).rgb;
 c+=texture2D(uB2,vU).rgb*.085;c=aces(c*1.45);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.17);c=mix(c,c*c*(3.-2.*c),.22);c*=1.-.42*dot(q,q)*1.1;c=mix(c,vec3(.75,.06,.02),uHurt*smoothstep(.2,.75,length(q)));
 c+=(fract(sin(dot(vU*uS+uTime,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c*uFade,1.);}`;

export const MV=`varying vec3 vP,vNn;varying vec3 vCol;attribute vec3 tint;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vNn=mat3(modelMatrix)*normal;vCol=tint;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const ROCKF=COMMON+TFH+`varying vec3 vNn;void main(){vec3 p=vP,N=normalize(vNn),Nn;float d=distance(p,uEye);vec3 a=ground(p,N,1180.+(p.y-height(p.xz))*.3,d,Nn);float s=shadowAt(p+N*3.)*cloudShade(p);vec4 b=bakeAt(p.xz);float up=clamp((p.y-height(p.xz))/160.,0.,1.);gl_FragColor=vec4(air(lightUp(a,Nn,N,p,s*mix(b.r,1.,up),.42+.58*clamp(N.y*.7+.55,0.,1.)),p),1.);}`;
export const BUILTF=COMMON+`varying vec3 vP,vNn,vCol;float bx2(float v,float per,float w){float q=abs(fract(v/per)-.5)*per;float f=fwidth(v)+.01;return smoothstep(per*.5-w-f,per*.5-w+f*.2,q)*clamp(1.3-f,0.,1.);}void main(){vec3 N=normalize(vNn);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uEye-vP);vec2 q=abs(N.y)>.7?vP.xz:vec2(vP.x+vP.z,vP.y);float n=texture(uD,q/23.).r*.6+texture(uD,q/5.).b*.4;float s=shadowAt(vP+N*2.)*cloudShade(vP);float nl=max(dot(N,uSun),0.);vec3 a=vCol*(.68+.62*n);vec3 H=normalize(uSun+V);
 float gl=step(vCol.r,-.5);vec3 gR=sky(reflect(-V,N)*vec3(1.,sign(reflect(-V,N).y+.0001),1.));vec3 c=vCol.r>1.5?vCol:gl>.5?mix(vec3(.02,.035,.045)*(1.+.8*step(.5,fract(sin(dot(floor(q/vec2(4.,3.6)),vec2(12.9,4.1)))*437.))),gR,.28+.6*pow(1.-max(dot(V,N),0.),4.))*(1.-.75*max(bx2(q.x,4.,.12),bx2(q.y,3.6,.16)))+SUNC*s*pow(max(dot(N,H),0.),500.)*2.:a*(SUNC*nl*s+mix(vec3(.2,.19,.15),vec3(.38,.50,.74),N.y*.5+.5)*.85)+SUNC*s*nl*pow(max(dot(N,H),0.),40.)*.12;gl_FragColor=vec4(air(c,vP),1.);}`;
export const TUNV=`varying vec3 vP,vNn;varying vec2 vU;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vNn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}`;
export const TUNF=COMMON+`varying vec3 vP,vNn;varying vec2 vU;uniform float uL;void main(){float h=height(vP.xz),cov=h-vP.y;if(cov<-1.5)discard;vec3 N=-normalize(vNn);float z=vU.y*uL,a=vU.x*6.28318,e=min(z,uL-z);
 float n=texture(uD,vec2(vU.x*6.,z/47.)).r*.5+texture(uD,vec2(vU.x*26.,z/11.)).r*.3+texture(uD,vec2(vU.x*70.,z/4.)).b*.2,cr=texture(uD,vec2(vU.x*9.,z/31.)).g;float rib=smoothstep(.40,.47,abs(fract(z/26.)-.5));vec3 c=mix(vec3(.21,.195,.18),vec3(.34,.325,.30),n)*(.55+.6*cr);c=mix(c,vec3(.36,.35,.33)*(.7+.5*n),rib);
 vec3 V=normalize(uEye-vP);float cell=(fract(z/26.+.5)-.5)*26.;vec3 L=vec3(0.);float em=0.;for(int k=0;k<2;k++){float la=k==0?2.62:3.66;float da=a-la;float d2=da*da*2100.+cell*cell;L+=vec3(1.,.74,.42)*150./(70.+d2);em+=smoothstep(.034,.022,abs(da))*smoothstep(7.,6.2,abs(cell));}
 float day=exp(-e/85.);vec3 col=c*(L*1.25+vec3(.42,.52,.70)*day*1.1+SUNC*day*day*.25+.035);float wet=pow(max(dot(reflect(-V,N),normalize(vec3(0.,1.,0.))),0.),6.)*(1.-n)*.35;col+=L*wet;col+=vec3(1.,.72,.38)*em*7.;
 float por=smoothstep(14.,11.,cov);col=mix(col,vec3(.52,.50,.47)*(.75+.4*n)*(vec3(.42,.52,.70)+SUNC*.35),por*.85);float hz=step(.5,fract(vU.x*36.))*smoothstep(5.,4.,abs(cov-7.));col=mix(col,vec3(2.6,.62,.10),hz*.75);
 float d=distance(vP,uEye);col=mix(col,vec3(.30,.26,.21),1.-exp(-d/2600.));gl_FragColor=vec4(col,1.);}`;
