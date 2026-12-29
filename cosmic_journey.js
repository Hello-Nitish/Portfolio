/**
 * My Cosmic Journey: WebGL2 scene drawn behind the timeline's real HTML labels and links.
 *
 * No dependencies. script.js loads this file only when the section is close to the viewport.
 * If WebGL2 is missing, too slow or the context is lost, the CSS version of the timeline shows instead.
 *
 * Frame: space -> black holes -> energy path -> trail -> planets/satellites -> ship -> bloom -> grade
 */
(() => {
    const roadmap = document.getElementById('roadmap');
    const container = roadmap?.querySelector('.timeline-container');
    const svgPath = roadmap?.querySelector('.desktop-path #cosmic-path');
    const host = roadmap?.parentElement;
    if (!roadmap || !container || !svgPath || !host || host.querySelector('.cosmic-canvas')) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'cosmic-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', {
        alpha: true, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true
    });
    if (!gl) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const HDR = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    const parallel = gl.getExtension('KHR_parallel_shader_compile');

    // ---------------------------------------------------------------- shaders
    const HEAD = `#version 300 es
precision highp float; precision highp int;
`;
    const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec2 h22(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*ns(p);p=p*2.03+vec3(17.1,9.2,5.7);a*=.5;}return s;}
`;
    // Deep space: baked nebula plus four star layers, each scrolling at its own depth
    const SPACE = `
uniform sampler2D uNeb; uniform float uScroll,uTime,uDust;
vec3 starLayer(vec2 p,float cell,float size,float gain,float seed){
 vec2 id=floor(p/cell); vec2 h=h22(id+seed); vec2 h2=h22(id*1.7+seed+9.);
 vec2 d=p-(id+.18+.64*h)*cell; float b=pow(h2.x,7.)*gain;
 float tw=.78+.22*sin(uTime*(.6+h2.y*2.2)+h2.x*50.);
 float r=length(d); float g=exp(-r*r/(size*size));
 g+=step(.975,h2.x)*smoothstep(1.,3.,size*gain)*.2*(exp(-abs(d.x)*1.8-abs(d.y)*.16)+exp(-abs(d.y)*1.8-abs(d.x)*.16));
 vec3 c=mix(vec3(1.,.72,.48),vec3(.62,.78,1.),smoothstep(.15,.7,h2.y));
 return c*g*b*tw;}
vec3 space(vec2 p){
 float s=uScroll;
 vec3 n=texture(uNeb,(p-vec2(0.,s*.72))/1500.).rgb; n*=n;
 vec3 n2=texture(uNeb,(p.yx*vec2(1.,-1.)-vec2(s*.5,0.))/2300.+.37).rgb; n2*=n2;
 vec3 c=vec3(.0007,.0013,.0032)+n*.15+n2*vec3(.045,.07,.11);
 c+=starLayer(p-vec2(0.,s*.8),34.,.75,1.1,3.);
 c+=starLayer(p-vec2(0.,s*.62),88.,.95,2.4,11.);
 c+=starLayer(p-vec2(0.,s*.42),210.,1.35,4.5,29.);
 vec2 q=p+vec2(uTime*3.,s*.35); vec2 id=floor(q/260.); vec2 h=h22(id+71.);
 float d=length(q-(id+.2+.6*h)*260.);
 c+=vec3(.25,.42,.8)*.035*step(.45,h.x)*smoothstep(4.+h.y*7.,0.,d)*uDust;
 return c;}
`;
    const FULL_VS = HEAD + `out vec2 vUv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
    // Quad centred at uC (canvas px, y down), half extent uE px, local units y up
    const QUAD_VS = HEAD + `uniform vec2 uRes,uC;uniform float uE,uUnit;out vec2 v;out vec2 vPx;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;v=q*uE/uUnit;vPx=uC+vec2(q.x,-q.y)*uE;
gl_Position=vec4(vPx.x/uRes.x*2.-1.,1.-vPx.y/uRes.y*2.,0.,1.);}`;

    const NEB_FS = HEAD + NOISE + `in vec2 vUv;out vec4 o;
void main(){vec3 p=vec3(vUv*3.2,1.7);
 vec3 w=vec3(fbm(p+3.1,5),fbm(p+8.4,5),0.);
 float a=fbm(p*1.15+w*2.4,6),b=fbm(p*.8+w.yxz*1.8+20.,5),f=fbm(p*3.4+w*3.,5);
 float m=smoothstep(.44,.86,a),k=smoothstep(.5,.85,b);
 vec3 c=vec3(.10,.22,.62)*m+vec3(.30,.10,.46)*k*.75+vec3(.02,.30,.36)*smoothstep(.52,.8,f)*m*1.3;
 c+=vec3(.75,.34,.22)*pow(m*k,1.5)*.8; c*=.35+.9*f;
 c*=1.-.65*smoothstep(.5,.72,fbm(p*2.2+w*1.4+40.,5));
 o=vec4(sqrt(clamp(c,0.,1.)),1.);}`;

    const SPACE_FS = HEAD + NOISE + SPACE + `in vec2 vUv;uniform vec2 uRes;uniform float uTop;out vec4 o;
void main(){o=vec4(space(vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y+uTop)),1.);}`;

    // Black hole: each ray is bent through a Schwarzschild field and picks up light where it crosses the disk
    const HOLE_FS = HEAD + NOISE + SPACE + `in vec2 v;in vec2 vPx;uniform float uTop,uTilt,uRoll,uSpin;out vec4 o;
void main(){
 float R=length(v); float edge=smoothstep(14.,8.5,R); if(edge<=0.)discard;
 float cr=cos(uRoll),sr=sin(uRoll); vec2 s=mat2(cr,-sr,sr,cr)*v;
 vec3 pos=vec3(s,-15.),vel=vec3(0,0,1); vec3 L=cross(pos,vel); float h2=dot(L,L);
 vec3 n=normalize(vec3(0.,cos(uTilt),-sin(uTilt))); vec3 ax=vec3(1,0,0),az=cross(ax,n);
 vec3 col=vec3(0); float tr=1.; bool cap=false; float pd=dot(pos,n);
 for(int i=0;i<110;i++){
  float r2=dot(pos,pos),r=sqrt(r2);
  if(r<1.02){cap=true;break;} if(r>15.5&&pos.z>0.)break;
  float dt=clamp(r*.095,.045,1.1);
  vel+=-1.5*h2*pos/(r2*r2*r)*dt; vec3 np=pos+vel*dt; float d=dot(np,n);
  if(d*pd<0.){
   vec3 hit=mix(pos,np,pd/(pd-d)); float rr=length(hit);
   if(rr>2.7&&rr<9.){
    float a=atan(dot(hit,az),dot(hit,ax)); float om=uSpin*4.2/pow(rr,1.5);
    // two offset noise phases cross-fade, so the swirl never winds up into aliasing
    float ph=fract(uTime*.07),w=abs(ph*2.-1.),den=0.;
    for(int k=0;k<2;k++){float t=(k==0?ph:fract(ph+.5))*14.; float an=a+om*t;
     float e=fbm(vec3(cos(an)*rr*.55,sin(an)*rr*.55,rr*1.5+float(k)*7.),3); den+=(k==0?1.-w:w)*e;}
    float ring=.65+.35*sin(rr*5.2+den*5.);
    float prof=smoothstep(2.7,3.3,rr)*pow(smoothstep(9.,3.2,rr),1.35);
    vec3 tang=normalize(cross(n,hit))*uSpin; float beta=.62*inversesqrt(max(rr-1.,.4));
    float dop=1./(1.-beta*dot(tang,-normalize(vel))); dop=dop*dop*dop;
    float temp=clamp(1.25-(rr-2.7)/5.2,0.,1.3)*mix(1.,dop,.35);
    vec3 hot=mix(vec3(.85,.16,.03),vec3(1.,.52,.16),smoothstep(.05,.55,temp)); hot=mix(hot,vec3(1.,.9,.74),smoothstep(.5,1.25,temp));
    float dens=prof*smoothstep(.22,.72,den)*ring;
    col+=tr*hot*dens*dop*1.7; tr*=1.-clamp(dens*.85,0.,.92);
   }}
  pos=np; pd=d;
 }
 vec3 bg=vec3(0);
 if(!cap){vec2 dv=mat2(cr,sr,-sr,cr)*normalize(vel).xy; vec2 q=vPx+vec2(dv.x,-dv.y)*140.*edge; bg=space(q+vec2(0.,uTop));}
 // photon ring: light that orbits before escaping piles up at the edge of the shadow
 float pr=exp(-pow((R-2.66)/.075,2.)); col+=tr*vec3(1.,.86,.66)*pr*1.5;
 col+=vec3(1.,.55,.24)*.045*exp(-max(R-2.6,0.)*.55)*smoothstep(2.5,2.8,R);
 o=vec4((col+bg*tr)*edge,edge);}`;

    const STRIP_VS = HEAD + `layout(location=0) in vec4 aP;layout(location=1) in vec3 aQ;
uniform vec2 uRes,uO;uniform float uW;out vec3 q;out float vy;
void main(){vec2 p=aP.xy+uO+aP.zw*aQ.x*uW;q=aQ;vy=aP.y;gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);}`;
    // Energy path: lit and flowing up to the reader's position, a faint dashed route after it
    const PATH_FS = HEAD + NOISE + `in vec3 q;in float vy;uniform float uW,uLit,uTime,uK;out vec4 o;
void main(){float d=q.x*uW/uK,s=q.y/uK,a=abs(d),w=1.-q.x*q.x;
 float lit=smoothstep(uLit+14.,uLit-14.,vy),hd=exp(-abs(vy-uLit)/26.);
 float n1=ns(vec3(s*.022-uTime*.9,1.,uTime*.25))-.5,n2=ns(vec3(s*.03-uTime*1.4,7.,uTime*.2))-.5;
 float st1=exp(-pow((d-n1*17.)*1.05,2.)),st2=exp(-pow((d-n2*22.)*1.2,2.));
 float core=exp(-d*d/1.7),glow=exp(-a/5.5);
 float pulse=pow(.5+.5*sin(s*.021-uTime*2.6),14.);
 vec3 on=vec3(.42,.68,1.)*core*(.75+1.9*pulse)+vec3(.03,.16,.75)*glow*(.32+.45*pulse)+vec3(.10,.42,1.)*st1*.45+vec3(.34,.22,1.)*st2*.38;
 float dash=smoothstep(.25,.35,abs(fract(s/18.)-.5));
 vec3 off=vec3(.12,.3,.75)*exp(-d*d/1.1)*dash*.5+vec3(.02,.07,.24)*glow*.35;
 vec3 c=mix(off,on,lit)+vec3(.6,.8,1.)*hd*(core*2.+glow*.7)*step(uLit,9e4);
 o=vec4(c*w*q.z,0.);}`;
    const TRAIL_FS = HEAD + NOISE + `in vec3 q;in float vy;uniform float uTime,uAlpha;out vec4 o;
void main(){float a=q.y,x=q.x; float n=ns(vec3(x*3.,a*9.+uTime*9.,uTime*2.));
 float core=exp(-x*x*26./(a+.12)),gl=exp(-x*x*5.)*(1.-abs(x));
 o=vec4((vec3(.85,.94,1.)*core*2.6*a+vec3(.08,.34,1.)*gl*a*1.5*(.55+.9*n))*a*uAlpha,0.);}`;

    // Planets: ray-cast spheres with procedural height, bump lighting, clouds and scattering at the limb
    // One program per surface type, and loop bounds passed as a uniform: both keep Direct3D compile times short
    const PLANET_FS = (type) => HEAD + `#define TYPE ${type}\n` + NOISE.replace('for(int i=0;i<o;i++)', 'for(int i=0;i<o*uOne;i++)').replace('float h31', 'uniform int uOne;\nfloat h31') + `in vec2 v;uniform float uTime,uSeed,uRot,uTilt,uUnit,uHover;
uniform vec3 uA,uB,uCc,uAtm,uL;uniform vec4 uF;out vec4 o;
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float crater(vec3 p,float sc){p*=sc;vec3 i=floor(p),f=fract(p);float h=0.;
 for(int q=0;q<27*uOne;q++){vec3 g=vec3(q%3,(q/3)%3,q/9)-1.;vec3 r=h33(i+g+uSeed);
  float rad=.18+.34*r.x*r.x;float d=length(g+r-f)/rad;
  if(d<1.5)h+=(d<1.?(d*d-1.)*.55:0.)+.28*exp(-pow((d-1.)*5.,2.));}
 return h/sc;}
float hgt(vec3 p){

#if TYPE==0
 return fbm(p*1.9+uSeed+.9*fbm(p*1.3+uSeed*2.,3),6);
#elif TYPE==1
 float a=fbm(p*2.1+uSeed+1.1*fbm(p*vec3(1.,2.6,1.)+uSeed,3),6);float c=abs(ns(p*2.6+uSeed*3.)-.5);
  return a-.22*smoothstep(.07,0.,c)*uF.x+crater(p,3.2)*.35;
#else
 return fbm(p*2.4+uSeed,5)*.35+crater(p,1.9)*1.15+crater(p+4.,4.3)*.9;
#endif
}
void main(){
 float r=length(v),fw=1.3/uUnit; vec3 col=vec3(0); float al=0.;
 float rl=length(uL.xy); vec2 l2=uL.xy/rl;
 // ring geometry (uF.w > 0): an ellipse in the plane of the tilted equator
 vec4 rg=vec4(0);
 if(uF.w>0.){vec2 e=rt(-uTilt)*v; vec2 k=vec2(e.x,e.y/.3); float rr=length(k);
  float m=smoothstep(1.38,1.44,rr)*smoothstep(2.18,2.1,rr); float bd=.45+.55*ns(vec3(rr*24.,3.,uSeed));
  bd*=1.-.8*smoothstep(.03,.0,abs(rr-1.84)); float front=step(e.y,0.);
  float sh=front>.5?1.:smoothstep(.75,1.15,length(v-l2*-1.*dot(v,-l2)*step(0.,dot(v,-l2))));
  rg=vec4(mix(uA,uCc,ns(vec3(rr*9.,1.,uSeed)))*(.35+.75*sh)*bd,m*bd*.85); rg.rgb*=rg.a;
  if(front<.5&&r<1.)rg=vec4(0);}
 if(r<1.+fw){
  float z=sqrt(max(1.-r*r,0.)); vec3 N=vec3(v,z);
  vec3 P=N; P.xy=rt(uTilt)*P.xy; P.xz=rt(uRot)*P.xz;
  float e=max(1.6/uUnit,.012),hs[4];
  for(int i=0;i<4*uOne;i++)hs[i]=hgt(P+e*vec3(i==1,i==2,i==3));
  float h=hs[0]; vec3 g=(vec3(hs[1],hs[2],hs[3])-h)/e;
  g-=P*dot(g,P); g.xz=rt(-uRot)*g.xz; g.xy=rt(-uTilt)*g.xy;
  float cl=0.,sea=0.,emi=0.; vec3 a; float bump=.32;
#if TYPE==0
   float land=smoothstep(uF.x,uF.x+.018,h),hi=smoothstep(uF.x+.03,uF.x+.2,h);
   vec3 oc=mix(uA*.32,uA,smoothstep(uF.x-.16,uF.x,h)); vec3 ld=mix(uB,uCc,hi);
   a=mix(oc,ld,land); float ice=smoothstep(.76,.84,abs(P.y)+.16*(h-.5)); a=mix(a,vec3(.8,.88,.95),ice);
   sea=(1.-land)*(1.-ice); bump*=land;
   vec3 cp=P; cp.xz=rt(uTime*.014)*cp.xz; float w=fbm(cp*2.2+uSeed*1.7,4);
   cl=smoothstep(.5,.74,fbm(cp*vec3(2.6,4.2,2.6)+w*1.9+uSeed,5))*uF.z;
   emi=land*uF.y*smoothstep(.62,.8,ns(P*17.))*smoothstep(.35,.65,ns(P*5.+3.))*(1.-cl);
#elif TYPE==1
   float b=ns(vec3(P.x*1.4,P.y*5.5+h*2.5,P.z*1.4)+uSeed);
   a=mix(uB,uA,smoothstep(.28,.62,h)); a=mix(a,uCc,smoothstep(.45,.8,b)*.6);
   a=mix(a,vec3(.86,.84,.82),smoothstep(.84,.9,abs(P.y)+.12*(h-.4))*uF.z);
   float cr=abs(ns(P*2.6+uSeed*3.)-.5)+.12*(ns(P*9.)-.5); emi=uF.y*smoothstep(.035,.0,abs(cr)); bump=.42;
#else
   float m=smoothstep(.4,.62,fbm(P*1.25+uSeed*2.,4)); a=mix(uA,uB,m*uF.x); a*=.75+.6*ns(P*7.+uSeed); a=mix(a,uCc,smoothstep(.03,.12,h-.18)*.5);
   float ck=abs(fbm(P*2.3+uSeed,4)-.47); a=mix(a,uCc,smoothstep(.018,.0,ck)*uF.z); bump=.95;
#endif
  vec3 Nb=normalize(N-g*bump); float raw=dot(N,uL),nl=dot(Nb,uL);
  float day=smoothstep(-.12,.22,raw); float df=max(nl,0.)*day;
  vec3 H=normalize(uL+vec3(0,0,1));
  col=a*(df*1.75+vec3(.006,.009,.018));
  col+=sea*day*vec3(1.,.93,.82)*(pow(max(dot(N,H),0.),90.)*2.6+pow(max(dot(N,H),0.),14.)*.16);
  col=mix(col,vec3(1.)*(max(raw+.06,0.)*1.45+.006),cl*.88);
  // sunset tint along the terminator of worlds with air
  col*=mix(vec3(1.),vec3(1.25,.82,.6),exp(-pow(raw*7.-.6,2.))*uF.z*float(TYPE==0));
  vec3 ec=TYPE==0?vec3(1.,.66,.28):vec3(1.,.24,.04);
  col+=ec*emi*(TYPE==0?smoothstep(.08,-.18,raw)*2.2:1.1+.5*sin(uTime*1.3+P.x*6.));
  float rim=pow(1.-z,3.2); col+=uAtm*rim*(smoothstep(-.35,.6,raw)*1.15+.03)*(1.+uHover*.8);
  al=smoothstep(1.+fw,1.-fw,r); col*=al;
 }
 float lit=smoothstep(-.7,.9,dot(v/max(r,.01),l2));
 float at=exp(-max(r-1.,0.)*7.5)*(1.-al); col+=uAtm*at*(lit*.34+.015)*(1.+uHover*1.1)*smoothstep(1.62,1.3,r);
 col=col*(1.-rg.a)+rg.rgb; al=al+rg.a*(1.-al);
 o=vec4(col,al);}`;

    // Glow (mode 0), arrival shock ring (1), hover reticle (2)
    const FX_FS = HEAD + `in vec2 v;uniform int uMode;uniform float uA,uTime;uniform vec3 uCol;out vec4 o;
void main(){float r=length(v),g=0.;
 if(uMode==0)g=exp(-r*r*7.)*.8+exp(-r*r*70.)*2.;
 else if(uMode==1){float R=.3+.65*(1.-pow(1.-uA,3.));g=exp(-pow((r-R)*60.,2.))*pow(1.-uA,2.)*.55+exp(-r*3.)*pow(1.-uA,4.)*.6;}
 else{float a=atan(v.y,v.x)+uTime*.5;float s=smoothstep(.12,.2,abs(fract(a/1.5708)-.5));
  g=exp(-pow((r-.86)*70.,2.))*s*.95+exp(-pow((r-.94)*90.,2.))*.22;g*=uA;}
 o=vec4(uCol*g*smoothstep(1.,.93,r),0.);}`;

    // Lit metal for the ship and the gold satellites
    const MESH_VS = HEAD + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec2 aM;
uniform mat3 uR;uniform vec2 uRes,uC;uniform float uS;out vec3 n,c,p;out vec2 m;
void main(){p=uR*aP;n=uR*aN;c=aC;m=aM;vec2 s=uC+vec2(p.x,-p.y)*uS;gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,-p.z*.3,1.);}`;
    const MESH_FS = HEAD + NOISE + `in vec3 n,c,p;in vec2 m;uniform vec3 uL;uniform float uAlpha,uTime;out vec4 o;
void main(){vec3 N=normalize(n),V=vec3(0,0,1),H=normalize(uL+V);float nl=max(dot(N,uL),0.),nh=max(dot(N,H),0.),fr=pow(1.-max(N.z,0.),4.);
 vec3 R=reflect(-V,N); float sky=smoothstep(-.3,1.,R.y*.7-R.x*.5);
 vec3 env=mix(vec3(.01,.015,.03),vec3(.32,.45,.75),sky*sky)+vec3(1.,.9,.75)*pow(max(dot(R,uL),0.),10.)*1.6;
 vec3 f=mix(vec3(.05),c,m.x);
 vec3 col=c*(1.-m.x*.75)*(nl*2.3+.03)+f*env*1.5+f*pow(nh,60.)*5.*step(.001,nl)+vec3(.12,.3,.8)*fr*.55;
 col+=c*m.y*(.85+.15*sin(uTime*21.)); o=vec4(col*uAlpha,uAlpha);}`;

    const DOWN_FS = HEAD + `in vec2 vUv;uniform sampler2D uT;uniform vec2 uPx;uniform float uFirst;out vec4 o;
vec3 s(vec2 d){vec3 c=texture(uT,vUv+d*uPx).rgb;if(uFirst>.5){c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.55,1.5,l);c/=1.+l*.12;}return c;}
void main(){vec3 c=s(vec2(0))*.25+(s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)))*.125+(s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625;o=vec4(c,1.);}`;
    const UP_FS = HEAD + `in vec2 vUv;uniform sampler2D uT;uniform vec2 uPx;out vec4 o;
void main(){vec3 c=texture(uT,vUv).rgb*4.;vec2 d=uPx;
 c+=(texture(uT,vUv+vec2(d.x,0)).rgb+texture(uT,vUv-vec2(d.x,0)).rgb+texture(uT,vUv+vec2(0,d.y)).rgb+texture(uT,vUv-vec2(0,d.y)).rgb)*2.;
 c+=texture(uT,vUv+d).rgb+texture(uT,vUv-d).rgb+texture(uT,vUv+vec2(d.x,-d.y)).rgb+texture(uT,vUv+vec2(-d.x,d.y)).rgb;o=vec4(c/16.*.85,1.);}`;
    // Final grade: filmic curve, split-tone, light grain, and a fade into the page above and below
    const POST_FS = HEAD + `in vec2 vUv;uniform sampler2D uT,uBl;uniform vec2 uRes;uniform float uTop,uSec,uTime,uBloom;out vec4 o;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 c=texture(uT,vUv).rgb+texture(uBl,vUv).rgb*uBloom;c=aces(c*.92);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c*vec3(.96,.99,1.06),c*vec3(1.05,1.,.95),smoothstep(.05,.7,l));
 c=pow(max(c,0.),vec3(1./2.2));c+=(h(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.018;
 float y=(1.-vUv.y)*uRes.y+uTop;float a=smoothstep(0.,150.,y)*smoothstep(uSec,uSec-170.,y);
 o=vec4(max(c,0.)*a,a);}`;

    // ---------------------------------------------------------------- program setup
    const programs = {};
    const sources = {
        nebula: [FULL_VS, NEB_FS], space: [FULL_VS, SPACE_FS], hole: [QUAD_VS, HOLE_FS], path: [STRIP_VS, PATH_FS],
        trail: [STRIP_VS, TRAIL_FS], planet0: [QUAD_VS, PLANET_FS(0)], planet1: [QUAD_VS, PLANET_FS(1)], planet2: [QUAD_VS, PLANET_FS(2)], fx: [QUAD_VS, FX_FS], mesh: [MESH_VS, MESH_FS],
        down: [FULL_VS, DOWN_FS], up: [FULL_VS, UP_FS], post: [FULL_VS, POST_FS]
    };
    for (const [name, pair] of Object.entries(sources)) {
        const p = gl.createProgram();
        pair.forEach((src, i) => {
            const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            gl.attachShader(p, s);
        });
        gl.linkProgram(p);
        programs[name] = { p, u: {} };
    }

    let current = null;
    function use(name, values) {
        current = programs[name];
        gl.useProgram(current.p);
        for (const k in values) set(k, values[k]);
        return current;
    }
    function set(k, v) {
        const { p, u } = current;
        if (!(k in u)) {
            u[k] = { at: gl.getUniformLocation(p, k), int: ['uOne', 'uMode', 'uT', 'uNeb', 'uBl'].includes(k) };
        }
        const { at, int } = u[k];
        if (!at) return;
        if (typeof v === 'number') int ? gl.uniform1i(at, v) : gl.uniform1f(at, v);
        else if (v.length === 2) gl.uniform2fv(at, v);
        else if (v.length === 3) gl.uniform3fv(at, v);
        else if (v.length === 4) gl.uniform4fv(at, v);
        else gl.uniformMatrix3fv(at, false, v);
    }

    // ---------------------------------------------------------------- scene data
    const rgb = (hex) => [16, 8, 0].map((s) => Math.pow(((hex >> s) & 255) / 255, 2.2));
    const LIGHT = (() => { const v = [-0.66, 0.52, 0.42], l = Math.hypot(...v); return v.map((x) => x / l); })();
    const EARTH = 0, MARS = 1, MOON = 2, SAT = 3;
    // One entry per milestone, in page order. f = type-specific: earth [sea, city lights, clouds], mars [canyons, lava, ice caps, ring], moon [maria, -, ice cracks]
    const WORLDS = [
        { t: EARTH, a: 0x1c6fd0, b: 0x3f8a4a, c: 0xb59a62, atm: 0x5aa8ff, f: [0.52, 0, 0.75, 0], tilt: 0.3, spin: 0.11 },   // 10th Grade
        { t: EARTH, a: 0x0f9aa8, b: 0x6aa84f, c: 0xe0c98a, atm: 0x58e0e8, f: [0.57, 0, 0.6, 0], tilt: -0.35, spin: 0.09 },  // 12th Grade
        { t: MARS, a: 0xc8562a, b: 0x7a2c16, c: 0xe39a62, atm: 0xff9a66, f: [1, 0, 1, 0], tilt: 0.25, spin: 0.08 },         // Volunteering
        { t: MARS, a: 0xd9a066, b: 0x8c5a32, c: 0xf2d2a0, atm: 0xffc98a, f: [0.4, 0, 0, 0], tilt: -0.2, spin: 0.1 },        // Secretary
        { t: EARTH, a: 0x1658b8, b: 0x2f7d3c, c: 0x8d7a4c, atm: 0x4c9dff, f: [0.47, 0.6, 0.85, 0], tilt: 0.41, spin: 0.08 }, // B.Tech
        { t: MARS, a: 0x4a2420, b: 0x1d1012, c: 0x7a3a2a, atm: 0xff5a2a, f: [1, 1, 0, 0], tilt: 0.15, spin: 0.07 },         // President
        { t: MARS, a: 0xb5472f, b: 0x5e1f1c, c: 0xd98a5a, atm: 0xff8060, f: [0.8, 0, 0.8, 0], tilt: -0.4, spin: 0.09 },     // PRO
        { t: SAT, v: 0 },                                                                                                   // Winner
        { t: MOON, a: 0xa8a7a4, b: 0x55585e, c: 0xe8e6e0, atm: 0x8fa6c8, f: [0.8, 0, 0, 0], tilt: 0.1, spin: 0.06 },        // NSIC
        { t: MARS, a: 0xcf8a4a, b: 0x9a5a30, c: 0xf0d0a4, atm: 0xffb070, f: [0.1, 0, 0, 1], tilt: 0.38, spin: 0.12 },       // Coordinator
        { t: MOON, a: 0x9fb6c9, b: 0x5d7f9c, c: 0xe6f4ff, atm: 0x9fd4ff, f: [0.6, 0, 0.9, 0], tilt: -0.3, spin: 0.07 },     // FSS
        { t: SAT, v: 1 },                                                                                                   // Top 100
        { t: MOON, a: 0x7d756d, b: 0x3a3634, c: 0xc4b8a8, atm: 0xa89c90, f: [1, 0, 0, 0], tilt: 0.35, spin: 0.05 },         // Zigma
        { t: MOON, a: 0xc6c2ba, b: 0x74767c, c: 0xffffff, atm: 0xa8bcdc, f: [0.9, 0, 0, 0], tilt: -0.15, spin: 0.05 },      // L&T Realty
        { t: EARTH, a: 0x1450c0, b: 0x2c8a4e, c: 0xa08a58, atm: 0x62b4ff, f: [0.5, 1, 0.8, 0], tilt: 0.38, spin: 0.06 },    // PGDM
        { t: SAT, v: 2 },                                                                                                   // Certified
        { t: MOON, a: 0xd2b48c, b: 0x8a6a4c, c: 0xfff0d4, atm: 0xffd9a0, f: [0.7, 0, 0.35, 0], tilt: 0.22, spin: 0.06 }     // Business Trainee
    ];
    const nodes = [...roadmap.querySelectorAll('.planet-node')].map((el, i) => {
        const w = WORLDS[i % WORLDS.length];
        return {
            el, w, x: 0, y: 0, r: 0, s: 0, hover: 0, want: 0, hit: -1, passed: null, seed: 3.7 + i * 5.31,
            a: rgb(w.a || 0), b: rgb(w.b || 0), c: rgb(w.c || 0), atm: rgb(w.atm || 0xffc860)
        };
    });
    const holes = [...roadmap.querySelectorAll('.wormhole')].map((el, i) => ({ el, x: 0, y: 0, tilt: i ? 0.2 : 0.17, roll: i ? -0.24 : 0.2, spin: i ? -1 : 1 }));

    // ---------------------------------------------------------------- meshes
    function mesh(build) {
        const out = [];
        const tri = (a, b, c, n, col, m) => [a, b, c].forEach((p, i) => out.push(...p, ...(Array.isArray(n[0]) ? n[i] : n), ...col, ...m));
        const id = (p) => p;
        const api = {
            box(c, s, col, m = [0.7, 0], at = id, dir = at) {
                for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
                    const u = (ax + 1) % 3, w = (ax + 2) % 3, n = [0, 0, 0]; n[ax] = sg;
                    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
                        const p = [...c]; p[ax] += sg * s[ax] / 2; p[u] += i * s[u] / 2; p[w] += j * s[w] / 2; return at(p);
                    });
                    const nn = dir(n);
                    tri(q[0], q[1], q[2], nn, col, m); tri(q[0], q[2], q[3], nn, col, m);
                }
            },
            // cone or cylinder along x
            tube(x0, r0, x1, r1, n, col, m = [0.7, 0], at = id, dir = at) {
                const sl = (r0 - r1) / Math.max(1e-3, Math.abs(x1 - x0));
                for (let i = 0; i < n; i++) {
                    const pt = (k, x, r) => at([x, Math.cos(k / n * 6.2832) * r, Math.sin(k / n * 6.2832) * r]);
                    const nm = (k) => { const v = [sl, Math.cos(k / n * 6.2832), Math.sin(k / n * 6.2832)], l = Math.hypot(...v); return dir(v.map((q) => q / l)); };
                    const a = pt(i, x0, r0), b = pt(i + 1, x0, r0), c = pt(i + 1, x1, r1), d = pt(i, x1, r1);
                    tri(a, b, c, [nm(i), nm(i + 1), nm(i + 1)], col, m); tri(a, c, d, [nm(i), nm(i + 1), nm(i)], col, m);
                    if (r1 > 0) tri(at([x1, 0, 0]), d, c, dir([1, 0, 0]), col, m);
                    if (r0 > 0) tri(at([x0, 0, 0]), b, a, dir([-1, 0, 0]), col, m);
                }
            }
        };
        build(api);
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
        [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36]].forEach(([l, n, o]) => {
            gl.enableVertexAttribArray(l);
            gl.vertexAttribPointer(l, n, gl.FLOAT, false, 44, o);
        });
        gl.bindVertexArray(null);
        return { vao, n: out.length / 11 };
    }
    const HULL = rgb(0xc9ced8), DARK = rgb(0x4a5566), GOLD = rgb(0xffc04a), CELL = rgb(0x1b3f9a), WARM = rgb(0xffd9a0), ION = rgb(0x7cc4ff);
    const spinX = (a) => (p) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];

    // The habitat ring turns around the ship's axis of travel (+x)
    const shipRing = mesh((g) => {
        for (let i = 0; i < 12; i++) {
            const at = spinX(i / 12 * 6.2832), big = i % 3 === 0;
            g.box([0, 1, 0], [big ? 0.46 : 0.34, 0.24, 0.4], i % 2 ? HULL : DARK, [0.75, 0], at);
            g.box([0, 1.135, 0], [0.2, 0.04, 0.24], HULL, [0.9, 0], at);
            g.box([0.18, 1, 0], [0.03, 0.06, 0.22], WARM, [0, big ? 2.4 : 1.1], at);
            const mid = spinX((i + 0.5) / 12 * 6.2832);
            g.box([0, 0.985, 0], [0.16, 0.12, 0.2], DARK, [0.8, 0], mid);
        }
        for (let i = 0; i < 4; i++) {
            const at = spinX(i / 4 * 6.2832);
            g.box([0, 0.55, 0], [0.07, 0.78, 0.07], HULL, [0.8, 0], at);
            g.box([-0.3, 1, 0], [0.12, 0.13, 0.13], ION, [0, 3.2], at);
        }
    });
    const shipCore = mesh((g) => {
        g.tube(-0.5, 0.17, 0.35, 0.2, 14, HULL);
        g.tube(0.35, 0.2, 0.62, 0.1, 14, DARK);
        g.tube(0.62, 0.1, 1.02, 0.13, 12, HULL);
        g.tube(1.02, 0.13, 1.42, 0.02, 12, HULL, [0.85, 0]);
        g.box([1.12, 0.09, 0], [0.12, 0.03, 0.1], ION, [0, 2.2]);
        g.box([0.85, 0, 0], [0.24, 0.05, 0.62], DARK, [0.6, 0]);
        for (const [y, z] of [[0.16, 0.16], [-0.16, 0.16], [0.16, -0.16], [-0.16, -0.16]]) {
            const at = (p) => [p[0], p[1] + y, p[2] + z], dir = (p) => p;
            g.tube(-0.74, 0.13, -0.42, 0.07, 10, DARK, [0.8, 0], at, dir);
            g.tube(-0.76, 0.1, -0.73, 0.1, 10, ION, [0, 4.5], at, dir);
        }
    });
    const sats = [2, 3, 2].map((count, kind) => mesh((g) => {
        g.box([0, 0, 0], [0.62, 0.72, 0.6], GOLD, [0.92, 0]);
        g.box([0, 0.4, 0], [0.46, 0.1, 0.46], HULL, [0.8, 0]);
        g.box([0, -0.4, 0], [0.5, 0.1, 0.5], DARK, [0.8, 0]);
        g.box([0.12, 0.08, 0.31], [0.16, 0.16, 0.04], ION, [0, 1.4]);
        for (const sd of [-1, 1]) {
            g.box([sd * 0.42, 0, 0], [0.28, 0.05, 0.05], HULL, [0.8, 0]);
            for (let i = 0; i < count; i++) for (let j = 0; j < 2; j++) {
                g.box([sd * (0.75 + i * 0.41), (j - 0.5) * 0.42, 0], [0.38, 0.39, 0.03], kind === 2 ? rgb(0x4a2a8c) : CELL, [0.55, 0.12]);
            }
            g.box([sd * (0.55 + count * 0.205), 0, -0.02], [count * 0.41, 0.03, 0.04], GOLD, [0.9, 0]);
        }
        const up = (p) => [p[1], p[0], -p[2]];
        g.tube(0.42, 0.04, 0.66, 0.04, 8, HULL, [0.8, 0], up);
        if (kind !== 1) { g.tube(0.8, 0.36, 0.62, 0.06, 20, HULL, [0.6, 0], up); g.tube(0.72, 0.025, 1.0, 0.025, 6, GOLD, [0.9, 0.3], up); }
        else g.tube(0.62, 0.02, 1.25, 0.02, 6, GOLD, [0.9, 0.3], up);
    }));

    const mul = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]); return o; };
    const rotX = (a) => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
    const rotY = (a) => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
    const rotZ = (a) => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

    // ---------------------------------------------------------------- path geometry
    const SAMPLES = 900, TRAIL = 40;
    // Phones use their own path down the left side; sample whichever one the layout is showing
    const phone = window.matchMedia('(max-width: 768px)');
    const phonePath = roadmap.querySelector('.mobile-path #cosmic-path-mobile') || svgPath;
    function sample(path) {
        const len = path.getTotalLength(), width = path.ownerSVGElement.viewBox.baseVal.width, out = [];
        for (let i = 0; i <= SAMPLES; i++) { const p = path.getPointAtLength(len * i / SAMPLES); out.push([p.x / width, p.y / 2100]); }
        return out;
    }
    let pts = [], pathLen = 1;
    function strip(count, usage) {
        const vao = gl.createVertexArray(), buf = gl.createBuffer(), data = new Float32Array(count * 2 * 7);
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, usage);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
        gl.bindVertexArray(null);
        return {
            vao, count: count * 2,
            write(list) { // list of [x, y, along, gain, widthScale]
                list.forEach((p, i) => {
                    const a = list[Math.max(0, i - 1)], b = list[Math.min(list.length - 1, i + 1)];
                    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1, w = p[4] ?? 1; nx = nx / l * w; ny = ny / l * w;
                    data.set([p[0], p[1], nx, ny, -1, p[2], p[3], p[0], p[1], nx, ny, 1, p[2], p[3]], i * 14);
                });
                gl.bindBuffer(gl.ARRAY_BUFFER, buf);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
            }
        };
    }
    const pathStrip = strip(SAMPLES + 1, gl.STATIC_DRAW);
    const trailStrip = strip(TRAIL, gl.DYNAMIC_DRAW);

    // ---------------------------------------------------------------- render targets
    const TIERS = [{ dpr: 2, msaa: 4 }, { dpr: 1.5, msaa: 4 }, { dpr: 1, msaa: 4 }, { dpr: 0.75, msaa: 0 }];
    let tier = (window.innerWidth <= 768 || (navigator.hardwareConcurrency || 8) <= 4) ? 1 : 0;
    let W = 0, H = 0, bw = 0, bh = 0, targets = null, nebula = null;

    function texture(w, h, float) {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, float ? gl.RGBA16F : gl.RGBA8, w, h);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        const f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        return { t, f, w, h };
    }
    function allocate() {
        if (targets) {
            [targets.scene, ...targets.bloom].forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });
            targets.rb.forEach((x) => gl.deleteRenderbuffer(x));
            gl.deleteFramebuffer(targets.draw);
        }
        const q = TIERS[tier], ratio = Math.min(window.devicePixelRatio || 1, q.dpr);
        bw = canvas.width = Math.round(W * ratio);
        bh = canvas.height = Math.round(H * ratio);
        const scene = texture(bw, bh, HDR), bloom = [];
        for (let i = 1; i <= 5; i++) bloom.push(texture(Math.max(2, bw >> i), Math.max(2, bh >> i), HDR));
        const draw = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
        const fmt = HDR ? gl.RGBA16F : gl.RGBA8;
        const samples = Math.min(q.msaa, gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES)[0] || 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, draw);
        gl.bindRenderbuffer(gl.RENDERBUFFER, color);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, fmt, bw, bh);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT16, bw, bh);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        targets = { scene, bloom, draw, rb: [color, depth] };
        return ok;
    }
    function bakeNebula() {
        nebula = texture(1024, 1024, false);
        gl.viewport(0, 0, 1024, 1024);
        use('nebula', {});
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindTexture(gl.TEXTURE_2D, nebula.t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    }

    // ---------------------------------------------------------------- layout
    let view = null, laidOut = '', seenHeight = 0;
    function measure() {
        const sec = host.getBoundingClientRect(), box = container.getBoundingClientRect();
        const width = document.documentElement.clientWidth;
        // Ignore the small height changes a phone's address bar makes while scrolling
        if (!seenHeight || Math.abs(window.innerHeight - seenHeight) > 140 || width !== W) seenHeight = window.innerHeight;
        const secH = sec.height, height = Math.round(Math.min(seenHeight * 1.36, secH));
        if (width !== W || height !== H) {
            W = width; H = height;
            canvas.style.width = `${W}px`;
            canvas.style.height = `${H}px`;
            if (!allocate()) return false;
        }
        const top = Math.max(0, Math.min(secH - H, -sec.top - (H - seenHeight) / 2));
        const k = box.width / container.clientWidth; // CSS scale of the phone and tablet layouts
        const small = phone.matches; // phone black holes and ship are drawn smaller so they stay clear of the names
        const art = k < 0.5 ? 1.55 : 1;
        view = { sec, box, top, secH, k, ox: box.left, oy: box.top - sec.top - top, scroll: -sec.top, art, holeArt: small ? 0.6 : art, shipArt: small ? 0.72 : art };
        const key = `${box.width.toFixed(1)}x${box.height.toFixed(1)}`;
        if (key !== laidOut) {
            laidOut = key;
            layoutPath();
        }
        return true;
    }
    function layoutPath() {
        const { box, k } = view;
        const path = phone.matches ? phonePath : svgPath;
        const span = path.ownerSVGElement.getBoundingClientRect().width;
        const holeArt = view.holeArt;
        pts = sample(path).map(([x, y]) => [x * span, y * box.height, 0, 1]);
        for (let i = 1; i < pts.length; i++) pts[i][2] = pts[i - 1][2] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        pathLen = pts[pts.length - 1][2];
        pts.forEach((p) => {
            // fade out before the black holes' shadows
            const end = (Math.min(p[2], pathLen - p[2]) - 44 * k * holeArt) / (34 * k * holeArt);
            p[3] = Math.max(0, Math.min(1, end)); });
        pathStrip.write(pts);
        nodes.forEach((n) => {
            n.x = n.el.offsetLeft * k;
            n.y = n.el.offsetTop * k;
            n.r = n.el.querySelector('.planet').offsetWidth / 2 * k * view.art;
            let best = 1e9;
            pts.forEach((p) => { const d = Math.hypot(p[0] - n.x, p[1] - n.y); if (d < best) { best = d; n.s = p[2]; } });
        });
        holes.forEach((h) => { h.x = h.el.offsetLeft * k; h.y = h.el.offsetTop * k; });
    }
    function at(s) {
        const f = Math.max(0, Math.min(1, s / pathLen)) * SAMPLES, i = Math.min(SAMPLES - 1, f | 0), t = f - i;
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    }
    // ---------------------------------------------------------------- drawing
    const LOOP = 34; // seconds for the ship to fly the whole route
    const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const visible = (y, pad) => y > -pad && y < H + pad;
    const quad = (x, y, extent, unit) => { set('uC', [x, y]); set('uE', extent); set('uUnit', unit); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const emptyVao = gl.createVertexArray();

    function drawMesh(m, x, y, scale, rot, alpha) {
        set('uC', [x, y]); set('uS', scale); set('uR', rot); set('uAlpha', alpha);
        gl.bindVertexArray(m.vao);
        gl.drawArrays(gl.TRIANGLES, 0, m.n);
        gl.bindVertexArray(emptyVao);
    }

    function render(time, dt) {
        const { ox, oy, top, k, art, scroll, secH } = view, res = [W, H], still = reduced.matches;
        const unit = k * art, focusY = scroll + window.innerHeight * 0.6 - top - oy; // reader's position, in path pixels
        gl.bindFramebuffer(gl.FRAMEBUFFER, targets.draw);
        gl.viewport(0, 0, bw, bh);
        gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, nebula.t);
        gl.bindVertexArray(emptyVao);

        const depth = still ? 0 : scroll, sky = { uRes: res, uTop: top, uScroll: depth, uTime: time, uDust: 1, uNeb: 0 };
        use('space', sky);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const holeUnit = 13 * k * view.holeArt;
        for (const h of holes) {
            if (!visible(h.y + oy, holeUnit * 14)) continue;
            use('hole', { ...sky, uTilt: h.tilt, uRoll: h.roll, uSpin: h.spin });
            quad(h.x + ox, h.y + oy, holeUnit * 14, holeUnit);
        }

        const pk = Math.max(0.55, k);
        use('path', { uRes: res, uO: [ox, oy], uW: 26 * pk, uK: pk, uTime: time, uLit: still ? 1e5 : focusY });
        gl.bindVertexArray(pathStrip.vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, pathStrip.count);

        // ship state for this frame
        const phase = (time % LOOP) / LOOP, s = phase * pathLen;
        const grow = smooth(0, 0.03, phase) * (1 - smooth(0.972, 1, phase));
        const pos = at(s), ahead = at(s + 3), behind = at(s - 3), shipUnit = k * view.shipArt, shipSize = 34 * shipUnit * (0.15 + 0.85 * grow);
        const heading = Math.atan2(ahead[1] - behind[1], ahead[0] - behind[0]);
        const shipSeen = !still && visible(pos[1] + oy, 320 * shipUnit);
        if (shipSeen) {
            const list = [], span = 190 * shipUnit;
            for (let i = 0; i < TRAIL; i++) {
                const a = i / (TRAIL - 1), q = at(Math.max(0, s - span * (1 - a) - shipSize * 0.6));
                list.push([q[0], q[1], a, 1, 0.25 + 0.75 * a]);
            }
            trailStrip.write(list);
            use('trail', { uRes: res, uO: [ox, oy], uW: 15 * shipUnit, uTime: time, uAlpha: grow });
            gl.bindVertexArray(trailStrip.vao);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, trailStrip.count);
        }
        gl.bindVertexArray(emptyVao);

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i], x = n.x + ox, y = n.y + oy;
            n.hover += (n.want - n.hover) * Math.min(1, dt * 9);
            const passed = focusY > n.y;
            if (n.passed === false && passed && !still) n.hit = time;
            n.passed = passed;
            if (!visible(y, n.r * 4)) continue;
            const r = n.r * (1 + 0.13 * n.hover), bob = still ? 0 : Math.sin(time * 0.7 + i * 1.9) * 2 * k;
            if (n.w.t === SAT) {
                use('fx', { uRes: res, uMode: 0, uA: 1, uTime: time, uCol: [0.16, 0.085, 0.02] });
                quad(x, y, r * 3.4, r * 3.4);
                gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
                use('mesh', { uRes: res, uL: LIGHT, uTime: 0 });
                const rot = mul(rotZ(0.3 - n.w.v * 0.28), mul(rotX(0.42), rotY(0.5 * Math.sin(time * 0.28 + i) + 0.35)));
                drawMesh(sats[n.w.v], x, y + bob, r * (n.w.v === 1 ? 1.2 : 1.42), rot, 1);
                gl.disable(gl.DEPTH_TEST);
            } else {
                const ext = n.w.f[3] ? 2.3 : 1.65;
                use(`planet${n.w.t}`, {
                    uRes: res, uOne: 1, uTime: time, uSeed: n.seed, uRot: time * n.w.spin + n.seed, uTilt: n.w.tilt, uHover: n.hover,
                    uA: n.a, uB: n.b, uCc: n.c, uAtm: n.atm, uL: LIGHT, uF: n.w.f
                });
                const ringed = n.w.f[3] ? 0.8 : 1;
                quad(x, y, r * ringed * ext, r * ringed);
            }
            if (n.hit >= 0 && time - n.hit < 1.5) {
                use('fx', { uRes: res, uMode: 1, uA: (time - n.hit) / 1.5, uTime: time, uCol: n.atm });
                quad(x, y, r * 2.5, r * 2.5);
            }
            if (n.hover > 0.02) {
                use('fx', { uRes: res, uMode: 2, uA: n.hover, uTime: time, uCol: [0.5, 0.78, 1] });
                quad(x, y, r * 1.75, r * 1.75);
            }
        }

        if (shipSeen) {
            const x = pos[0] + ox, y = pos[1] + oy, ex = x - Math.cos(heading) * shipSize * 0.7, ey = y - Math.sin(heading) * shipSize * 0.7;
            gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
            use('mesh', { uRes: res, uL: LIGHT, uTime: time });
            const frame = mul(rotZ(-heading), mul(rotY(-0.72), rotX(0.25)));
            drawMesh(shipCore, x, y, shipSize, frame, grow);
            drawMesh(shipRing, x, y, shipSize, mul(frame, rotX(time * 0.55)), grow);
            gl.disable(gl.DEPTH_TEST);
            use('fx', { uRes: res, uMode: 0, uA: 1, uTime: time, uCol: [0.12 * grow, 0.36 * grow, 0.95 * grow] });
            quad(ex, ey, shipSize * 1.15, shipSize * 1.15);
        }

        // resolve, bloom, grade
        gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets.draw);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, targets.scene.f);
        gl.blitFramebuffer(0, 0, bw, bh, 0, 0, bw, bh, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        let src = targets.scene;
        use('down', { uT: 0 });
        targets.bloom.forEach((b, i) => {
            gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h);
            gl.bindTexture(gl.TEXTURE_2D, src.t);
            set('uPx', [1 / src.w, 1 / src.h]); set('uFirst', i ? 0 : 1);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            src = b;
        });
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        use('up', { uT: 0 });
        for (let i = targets.bloom.length - 2; i >= 0; i--) {
            const b = targets.bloom[i], from = targets.bloom[i + 1];
            gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h);
            gl.bindTexture(gl.TEXTURE_2D, from.t);
            set('uPx', [1 / from.w, 1 / from.h]);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, bw, bh);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, targets.bloom[0].t);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, targets.scene.t);
        use('post', { uT: 0, uBl: 1, uRes: res, uTop: top, uSec: secH, uTime: still ? 0 : time, uBloom: HDR ? 0.3 : 0.24 });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        // the page-wide particle mesh can rest while this scene covers the whole viewport
        window.cosmicCovers = ready && view.sec.top < -150 && view.sec.top + secH > window.innerHeight + 170;
        canvas.style.transform = `translate(${-view.sec.left}px, ${top}px)`;
    }

    // ---------------------------------------------------------------- loop, quality control and lifecycle
    const MIN_GAP = 15;
    let raf = 0, inView = false, ready = false, dead = false, clock = 3, last = 0, slow = 0, frames = 0;
    function announce(on) {
        host.classList.toggle('cosmic-on', on);
        roadmap.dispatchEvent(new CustomEvent('cosmic', { detail: on }));
    }
    function shutdown() { // back to the CSS timeline
        if (dead) return;
        dead = true;
        window.cosmicCovers = false;
        cancelAnimationFrame(raf);
        watcher.disconnect();
        window.removeEventListener('scroll', redraw);
        window.removeEventListener('resize', redraw);
        announce(false);
        host.classList.remove('cosmic-host');
        canvas.remove();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
    function tune(ms) { // average over 50 frames; step quality down when the device cannot keep up
        slow += ms;
        if (++frames < 50) return;
        const avg = slow / frames;
        slow = frames = 0;
        if (avg < 24) return;
        if (tier < TIERS.length - 1) { tier++; allocate(); } else if (avg > 55) shutdown();
    }
    function frame(now) {
        raf = 0;
        if (dead || !inView || document.hidden) return;
        // 60 frames a second is enough; skipping the extra ones on 120 Hz screens halves the graphics work
        if (last && now - last < MIN_GAP && !reduced.matches) { raf = requestAnimationFrame(frame); return; }
        const gap = now - last, dt = Math.min(0.05, gap / 1000);
        if (last && gap < 250 && !reduced.matches) tune(gap);
        last = now;
        if (dead) return;
        if (!reduced.matches) clock += dt;
        if (!measure()) { shutdown(); return; }
        render(clock, reduced.matches ? 1 : dt);
        if (!ready) { ready = true; announce(true); }
        if (!reduced.matches) raf = requestAnimationFrame(frame);
    }
    function redraw() { if (!raf && !dead && inView) { last = 0; raf = requestAnimationFrame(frame); } }

    const watcher = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!inView) window.cosmicCovers = false; redraw(); }, { rootMargin: '120px 0px' });
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); shutdown(); });
    document.addEventListener('visibilitychange', redraw);
    window.addEventListener('scroll', redraw, { passive: true });
    window.addEventListener('resize', redraw, { passive: true });
    reduced.addEventListener('change', redraw);
    nodes.forEach((n) => {
        const on = () => { n.want = 1; redraw(); }, off = () => { n.want = 0; redraw(); };
        n.el.addEventListener('pointerenter', on); n.el.addEventListener('pointerleave', off);
        n.el.addEventListener('focus', on); n.el.addEventListener('blur', off);
    });

    // Let the driver compile in the background, then start
    function begin() {
        const all = Object.entries(programs);
        if (parallel && !all.every(([, x]) => gl.getProgramParameter(x.p, parallel.COMPLETION_STATUS_KHR))) { setTimeout(begin, 60); return; }
        for (const [key, x] of all) {
            if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) {
                const why = gl.getAttachedShaders(x.p).map((s) => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(x.p);
                console.warn(`Cosmic scene off (${key}): ${why}`);
                return;
            }
        }
        host.classList.add('cosmic-host');
        host.prepend(canvas);
        bakeNebula();
        watcher.observe(host);
    }
    begin();
})();
