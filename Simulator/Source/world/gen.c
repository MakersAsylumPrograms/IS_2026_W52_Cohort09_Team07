#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
typedef float f; static uint32_t rs=12345; static inline uint32_t rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return rs;} static inline f rf(){return (rnd()>>8)/16777216.f;}
static inline uint32_t H(int x,int y,int s){uint32_t h=x*374761393u+y*668265263u+s*2246822519u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static f gn(f x,f y,int per,int s){int xi=floorf(x),yi=floorf(y);f a=x-xi,b=y-yi;f v[4];for(int k=0;k<4;k++){int cx=((xi+(k&1))%per+per)%per,cy=((yi+(k>>1))%per+per)%per;f an=H(cx,cy,s)*(6.2831853f/4294967296.f);v[k]=cosf(an)*(a-(k&1))+sinf(an)*(b-(k>>1));}
 f u=a*a*a*(a*(a*6-15)+10),w=b*b*b*(b*(b*6-15)+10);return 1.5f*((v[0]+(v[1]-v[0])*u)*(1-w)+(v[2]+(v[3]-v[2])*u)*w);}
static f fbm(f x,f y,int per,int oct,int s){f a=.5,r=0;for(int i=0;i<oct;i++){r+=a*gn(x*per,y*per,per,s+i);per*=2;a*=.5;}return r;}
static f ridge(f x,f y,int per,int oct,int s){f a=.5,r=0,w=1;for(int i=0;i<oct;i++){f n=1-fabsf(gn(x*per,y*per,per,s+i))*1.6f;if(n<0)n=0;n*=n;r+=a*n*w;w=n*1.7f;if(w>1)w=1;per*=2;a*=.5;}return r;}
static f ss(f a,f b,f x){x=(x-a)/(b-a);if(x<0)x=0;if(x>1)x=1;return x*x*(3-2*x);}
static void erode(f*h,int N,long drops,f cell,int life,f ks,f kd,f cap){int M=N-1;
 // brush r=2
 int bx[25],by[25],nb=0;f bw[25],sw=0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){f w=2.6f-sqrtf(i*i+j*j);if(w>0){bx[nb]=i;by[nb]=j;bw[nb++]=w;sw+=w;}}for(int i=0;i<nb;i++)bw[i]/=sw;
 for(long d=0;d<drops;d++){f x=rf()*N,y=rf()*N,dx=0,dy=0,v=1,w=1,sed=0;for(int t=0;t<life;t++){int xi=(int)x,yi=(int)y;f a=x-xi,b=y-yi;xi&=M;yi&=M;int x1=(xi+1)&M,y1=(yi+1)&M;f h0=h[yi*N+xi],h1=h[yi*N+x1],h2=h[y1*N+xi],h3=h[y1*N+x1];
  f gx=((h1-h0)*(1-b)+(h3-h2)*b)/cell,gy=((h2-h0)*(1-a)+(h3-h1)*a)/cell,hh=(h0*(1-a)+h1*a)*(1-b)+(h2*(1-a)+h3*a)*b;if(hh<-25)break;
  dx=dx*.25f-gx*.75f;dy=dy*.25f-gy*.75f;f l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)break;dx/=l;dy/=l;f nx=x+dx,ny=y+dy;if(nx<0)nx+=N;if(ny<0)ny+=N;if(nx>=N)nx-=N;if(ny>=N)ny-=N;
  int X=(int)nx,Y=(int)ny;f A=nx-X,B=ny-Y;X&=M;Y&=M;int X1=(X+1)&M,Y1=(Y+1)&M;f nh=(h[Y*N+X]*(1-A)+h[Y*N+X1]*A)*(1-B)+(h[Y1*N+X]*(1-A)+h[Y1*N+X1]*A)*B,dh=nh-hh;
  f sl=-dh/cell;f c=(sl>.015f?sl:.015f)*v*w*cap;
  if(dh>0||sed>c){f q=dh>0?(dh<sed?dh:sed):(sed-c)*kd;sed-=q;h[yi*N+xi]+=q*(1-a)*(1-b);h[yi*N+x1]+=q*a*(1-b);h[y1*N+xi]+=q*(1-a)*b;h[y1*N+x1]+=q*a*b;}
  else{f q=(c-sed)*ks;if(q>-dh)q=-dh;for(int i=0;i<nb;i++)h[((yi+by[i])&M)*N+((xi+bx[i])&M)]-=q*bw[i];sed+=q;}
  v=sqrtf(fmaxf(.05f,v*v+sl*2.2f))*.97f;if(v>4)v=4;w*=.985f;x=nx;y=ny;}}}
static void thermal(f*h,int N,f cell,f tal,int it){int M=N-1;f*g=malloc(4L*N*N);for(int k=0;k<it;k++){memcpy(g,h,4L*N*N);for(int y=0;y<N;y++)for(int x=0;x<N;x++){f c=g[y*N+x],m=0;const int D[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int i=0;i<4;i++){f o=g[((y+D[i][1])&M)*N+((x+D[i][0])&M)],e=c-o;if(e>tal*cell)m-=(e-tal*cell)*.2f;else if(-e>tal*cell)m+=(-e-tal*cell)*.2f;}h[y*N+x]+=m;}}free(g);}

static f*HV;static int*HP;static int hn;static f*FK;
static inline void hpush(int i){int k=hn++;f v=FK[i];while(k){int p=(k-1)>>1;if(FK[HP[p]]<=v)break;HP[k]=HP[p];k=p;}HP[k]=i;}
static inline int hpop(){int r=HP[0],i=HP[--hn];f v=FK[i];int k=0;for(;;){int c=2*k+1;if(c>=hn)break;if(c+1<hn&&FK[HP[c+1]]<FK[HP[c]])c++;if(FK[HP[c]]>=v)break;HP[k]=HP[c];k=c;}HP[k]=i;return r;}
static void rivers(f*h,f*U,int N,f cell,int its,f up,f K,f tal){long NN=(long)N*N;int M=N-1;FK=malloc(4*NN);HP=malloc(4*NN+16);int*R=malloc(4*NN),*ST=malloc(4*NN);f*A=malloc(4*NN);uint8_t*S=malloc(NN);
 const int NX[8]={1,0,-1,0,1,-1,-1,1},NY[8]={0,1,0,-1,1,1,-1,-1};
 for(int it=0;it<its;it++){memset(S,0,NN);hn=0;long n=0;for(long i=0;i<NN;i++)if(U[i]<0){h[i]=0;FK[i]=0;R[i]=i;S[i]=1;}
  for(long i=0;i<NN;i++)if(U[i]<0){int x=i%N,y=i/N,e=0;for(int k=0;k<4;k++)if(U[(long)((y+NY[k])&M)*N+((x+NX[k])&M)]>=0)e=1;if(e)hpush(i);else{S[i]=2;ST[n++]=i;}}
  while(hn){int i=hpop();S[i]=2;ST[n++]=i;int x=i%N,y=i/N;
   if(U[i]>=0&&FK[i]<=h[i]){f bs=0;for(int k=0;k<8;k++){int j=((y+NY[k])&M)*N+((x+NX[k])&M);if(S[j]==2){f q=(h[i]-h[j])/(k>3?1.4142f:1.f);if(q>bs){bs=q;R[i]=j;}}}}
   for(int k=0;k<8;k++){int j=((y+NY[k])&M)*N+((x+NX[k])&M);if(!S[j]){S[j]=1;R[j]=i;FK[j]=fmaxf(h[j],FK[i]+1e-4f);hpush(j);}}}
  for(long i=0;i<NN;i++)A[i]=cell*cell/1024;for(long k=n-1;k>=0;k--){int i=ST[k];if(R[i]!=i)A[R[i]]+=A[i];}
  for(long k=0;k<n;k++){int i=ST[k],j=R[i];if(U[i]<0||j==i)continue;h[i]+=U[i]*up;f L=((j%N!=i%N)&&(j/N!=i/N))?cell*1.4142f:cell;f F=K*sqrtf(A[i])/L;h[i]=(h[i]+F*h[j])/(1+F);}
  if(it%2)thermal(h,N,cell,tal,2);}
 free(FK);free(HP);free(R);free(ST);free(A);free(S);}
int main(){int N=1024;f*h=malloc(4L*N*N);

 f*U=malloc(4L*N*N),*DL=malloc(4L*N*N);
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){f u=(f)x/N,v=(f)y/N;f wx=fbm(u,v,4,5,11)*.10f,wy=fbm(u,v,4,5,37)*.10f,a=u+wx,b=v+wy;
  f big=fbm(a,b,3,5,71)*1.5f+.56f;f r=ridge(a,b,6,3,101);f m=ss(.20f,.72f,big);
  U[y*N+x]=big<.17f?-1:(.045f+.12f*ss(.17f,.45f,big)+m*(.16f+1.15f*r*r));h[y*N+x]=big<.17f?0:rf()*8+20*(fbm(u,v,32,4,401)+.5f);DL[y*N+x]=(big-.17f);}
 long NN=(long)N*N;int Q=512;f*h2=malloc(4L*Q*Q),*U2=malloc(4L*Q*Q);for(int y=0;y<Q;y++)for(int x=0;x<Q;x++){h2[y*Q+x]=h[(2*y)*N+2*x];U2[y*Q+x]=U[(2*y)*N+2*x];}
 rivers(h2,U2,Q,64,260,26,1.5f,.86f);
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){f sx=x*.5f,sy=y*.5f;int a=sx,b=sy;f p=sx-a,q=sy-b;h[y*N+x]=(h2[b*Q+a]*(1-p)+h2[b*Q+((a+1)&511)]*p)*(1-q)+(h2[((b+1)&511)*Q+a]*(1-p)+h2[((b+1)&511)*Q+((a+1)&511)]*p)*q+(rf()-.5f)*10;}
 rivers(h,U,N,32,50,26,1.5f,.90f);
 {f mx=0;for(long i=0;i<NN;i++)mx=fmaxf(mx,h[i]);printf("raw max %.0f\n",mx);f k=3700/mx;for(long i=0;i<NN;i++){h[i]*=k;if(U[i]<0)h[i]=fmaxf(-60,DL[i]*900);else h[i]+=3;}}
 erode(h,N,500000,32,70,.12f,.30f,20);thermal(h,N,32,1.5f,3);
 int K=2048;f*g=malloc(4L*K*K);for(int y=0;y<K;y++)for(int x=0;x<K;x++){ // bicubic up
  f sx=x*.5f,sy=y*.5f;int ix=sx,iy=sy;f a=sx-ix,b=sy-iy;f wx[4]={((-.5f*a+1)*a-.5f)*a,((1.5f*a-2.5f)*a)*a+1,((-1.5f*a+2)*a+.5f)*a,((.5f*a-.5f)*a)*a},wy[4]={((-.5f*b+1)*b-.5f)*b,((1.5f*b-2.5f)*b)*b+1,((-1.5f*b+2)*b+.5f)*b,((.5f*b-.5f)*b)*b};f s=0;for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=wx[i]*wy[j]*h[((iy+j-1)&1023)*N+((ix+i-1)&1023)];
  f u=(f)x/K,v=(f)y/K;f hi=ss(150,900,s);s+=s<2?0:((ridge(u,v,48,5,301)-.45f)*(10+110*hi)+fbm(u,v,64,4,331)*(5+16*hi))*ss(2,40,s);g[y*K+x]=s;}
 erode(g,K,2600000,16,64,.20f,.25f,10);thermal(g,K,16,1.85f,6);
 // airport by the lake: flat ground at 12 m, and hills nearby kept low
 {f AX=7168,AZ=11776,an=30*.0174532925f,sx=sinf(an),sz=-cosf(an),rx=cosf(an),rz=sinf(an);for(int y=0;y<K;y++)for(int x=0;x<K;x++){f qx=x*16-AX,qz=y*16-AZ;qx-=32768*floorf(qx/32768+.5f);qz-=32768*floorf(qz/32768+.5f);f u=qx*sx+qz*sz,v=qx*rx+qz*rz;f eu=fmaxf(fabsf(u)-2900,0),ev=fmaxf(fabsf(v-300)-750,0),R=hypotf(eu*.55f,ev),E=hypotf(eu,ev);f*p=&g[y*K+x];if(*p>12){f t=14+R*.085f+(R>7000?(R-7000)*.25f:0),d=*p-12;f k=ss(14500,8500,hypotf(u,v));f c=t*(1-expf(-d/t));*p=12+c*k+d*(1-k);}
  f w=*p<4?70:420;f m=ss(w,0,E);*p=*p*(1-m)+12*m;}}
 // lakes: flatten beds a little, lift nothing
 f mn=1e9,mx=-1e9;long w=0;for(long i=0;i<(long)K*K;i++){if(g[i]<-60)g[i]=-60;if(g[i]<mn)mn=g[i];if(g[i]>mx)mx=g[i];w+=g[i]<0;}printf("min %.0f max %.0f water %.1f%%\n",mn,mx,100.*w/K/K);
 FILE*o=fopen("h.f32","wb");fwrite(g,4,(long)K*K,o);fclose(o);
 // bake: sun shadow, sky openness, stream amount at 1024
 f sd[3]={-.62f,0,-.48f};f el=35*.0174533f;f L=hypotf(sd[0],sd[2]);f dx=sd[0]/L,dz=sd[2]/L,te=tanf(el);uint8_t*B=malloc(3L*N*N);
 f*fl=malloc(4L*N*N);for(long i=0;i<(long)N*N;i++)fl[i]=0;
 #define G(X,Y) g[((Y)&2047)*K+((X)&2047)]
 for(int d=0;d<1500000;d++){f x=rf()*K,y=rf()*K;f vx=0,vy=0;for(int t=0;t<220;t++){int xi=x,yi=y;f gx=G(xi+1,yi)-G(xi-1,yi),gy=G(xi,yi+1)-G(xi,yi-1);if(G(xi,yi)<0)break;fl[((yi&2047)>>1)*N+((xi&2047)>>1)]+=1;vx=vx*.4f-gx;vy=vy*.4f-gy;f l=hypotf(vx,vy);if(l<1e-4f)break;x+=vx/l;y+=vy/l;if(x<0)x+=K;if(y<0)y+=K;if(x>=K)x-=K;if(y>=K)y-=K;}}
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){int X=x*2,Y=y*2;f h0=fmaxf(0,G(X,Y)),sh=1;f best=1e9;for(f t=1.5f;t<330;t*=1.018f,t+=.4f){f px=X+dx*t,py=Y+dz*t;int a=floorf(px),b=floorf(py);f fa=px-a,fb=py-b;f hh=(G(a,b)*(1-fa)+G(a+1,b)*fa)*(1-fb)+(G(a,b+1)*(1-fa)+G(a+1,b+1)*fa)*fb;f ray=h0+3+t*16*te;f c=(ray-hh)/(t*16);if(c<best)best=c;if(best<-.05f)break;}sh=ss(-.012f,.03f,best);
  f ao=0;for(int k=0;k<12;k++){f an=k*.5236f,ca=cosf(an),sa=sinf(an),mxs=0;for(f t=2;t<90;t*=1.5f){f s=(G((int)(X+ca*t),(int)(Y+sa*t))-h0)/(t*16);if(s>mxs)mxs=s;}ao+=1-mxs/sqrtf(1+mxs*mxs);}ao/=12;
  B[(y*N+x)*3]=sh*255;B[(y*N+x)*3+1]=ao*255;f q=log2f(1+fl[y*N+x])/9;B[(y*N+x)*3+2]=(q>1?1:q)*255;}
 o=fopen("b.rgb","wb");fwrite(B,3,(long)N*N,o);fclose(o);printf("sun %f %f %f\n",dx*cosf(el),sinf(el),dz*cosf(el));}
