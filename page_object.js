/**
 * Page header object: a small 3D model of the page's menu icon.
 * Each header ships with a still image; where WebGL2 is available this draws the same model live,
 * turning a few degrees so the studio light slides across it. It is shown out of focus (CSS blur),
 * so it renders small, at 30 frames a second, and only while the header is on screen.
 */
(() => {
    const holder = document.querySelector('.pg-object');
    const TYPES = { briefcase: 0, trophy: 1, cap: 2, people: 3, book: 4, plane: 5, ship: 6 };
    const type = holder && TYPES[holder.dataset.object];
    if (type === undefined || type === null) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return; // the still image is enough

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power' });
    if (!gl) return;

    const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID%2*4-1,gl_VertexID/2*4-1);gl_Position=vec4(p,0,1);}`;
    // camera yaw, pitch and zoom that suit each model
    const VIEW = [[-0.5, 0.2, 0.84], [-0.4, 0.16, 0.98], [-0.28, 0.38, 0.84], [-0.3, 0.2, 0.9], [-0.42, 0.74, 0.82], [-2.5, 0.55, 0.86], [-0.72, 0.34, 0.8]][type];
    const FS = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float uTurn;
#define T ${type}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float b2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cy(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cap(vec3 p,vec3 a,vec3 b,float r){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.))-r;}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float tri(vec3 p,vec3 a,vec3 b,vec3 c){vec3 ba=b-a,pa=p-a,cb=c-b,pb=p-b,ac=a-c,pc=p-c,n=cross(ba,ac);
 return sqrt((sign(dot(cross(ba,n),pa))+sign(dot(cross(cb,n),pb))+sign(dot(cross(ac,n),pc))<2.)?min(min(dot(ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa,ba*clamp(dot(ba,pa)/dot(ba,ba),0.,1.)-pa),dot(cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb,cb*clamp(dot(cb,pb)/dot(cb,cb),0.,1.)-pb)),dot(ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc,ac*clamp(dot(ac,pc)/dot(ac,ac),0.,1.)-pc)):dot(n,pa)*dot(n,pa)/dot(n,n));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){vec2 d=vec2(9.,0.);
#if T==0
 p.y+=.1;float b=bx(p,vec3(1.05,.7,.27),.13);b=max(b,-bx(p-vec3(0,.1,0),vec3(2.,.012,2.),.004));d=vec2(b,0.);
 vec3 h=p-vec3(0,.84,0);float hd=max(abs(b2(h.xy,vec2(.36,.24),.12))-.045,abs(h.z)-.06)-.012;d=U(d,vec2(max(hd,-(p.y-.68)),1.));
 vec3 k=vec3(abs(p.x)-.52,p.y-.1,p.z-.275);d=U(d,vec2(bx(k,vec3(.1,.13,.035),.025),1.));
 vec3 e=vec3(abs(p.x)-.98,abs(p.y)-.63,p.z);d=U(d,vec2(bx(e,vec3(.115,.115,.285),.1),1.));
#elif T==1
 p.y+=.02;float r=length(p.xz);
 float y=clamp((p.y+.12)/.92,0.,1.);float w=.56*pow(y,.42)+.03;float cup=(abs(r-w)-.03)*.62;cup=max(cup,max(p.y-.8,-.12-p.y));d=vec2(cup,1.);
 d=U(d,vec2(length(vec2(r-.59,p.y-.8))-.04,1.));
 vec3 q=p;q.x=abs(q.x);vec2 hq=vec2(q.x-.6,q.y-.42);hq.y/=1.25;float hd=length(vec2(length(hq)-.25,q.z))-.042;hd=max(hd,w-.01-q.x);d=U(d,vec2(hd*.85,1.));
 float st=(r-(.06+.16*pow(clamp((-.12-p.y)/.42,0.,1.),2.6)))*.7;d=U(d,vec2(max(st,max(p.y+.08,-.55-p.y)),1.));
 d=U(d,vec2(length((p-vec3(0,-.24,0))*vec3(1,1.5,1))/1.5-.085,1.));
 d=U(d,vec2(cy(p-vec3(0,-.59,0),.32,.05,.02),1.));d=U(d,vec2(cy(p-vec3(0,-.78,0),.44,.15,.03),0.));
#elif T==2
 vec3 q=p-vec3(0,.28,0);q.xz=r2(.785)*q.xz;d=vec2(bx(q,vec3(.86,.04,.86),.02),0.);
 vec3 k=p-vec3(0,-.08,0);float cr=.52+.05*(-k.y);float sk=max(length(k.xz)-cr,abs(k.y)-.33)-.02;d=U(d,vec2(sk,0.));
 d=U(d,vec2(cy(p-vec3(0,-.37,0),.555,.035,.015),1.));
 d=U(d,vec2(cy(p-vec3(0,.34,0),.075,.03,.02),1.));vec3 e=vec3(.86,.33,.42);d=U(d,vec2(cap(p,vec3(0,.345,0),e,.018),1.));
 d=U(d,vec2(cap(p,e,e-vec3(0,.5,0),.018),1.));d=U(d,vec2(length(p-e+vec3(0,.52,0))-.06,1.));vec3 t=p-e+vec3(0,.72,0);float tr=.055+.05*(-t.y)+.007*sin(atan(t.z,t.x)*14.);d=U(d,vec2(max(length(t.xz)-tr,abs(t.y)-.17)*.7,1.));
#elif T==3
 for(int i=0;i<3;i++){float s=i==0?1.:.8;vec3 c=i==0?vec3(0,-.02,.26):vec3(i==1?-.74:.74,.02,-.24);vec3 q=(p-c)/s;float m=i==0?1.:0.;
  float hd=length(q.xy-vec2(0,.46))-.25,b=max(b2(q.xy-vec2(0,-.5),vec2(.52,.56),.5),-.52-q.y);
  vec2 e=vec2(min(hd,b)+.06,abs(q.z)-.12);d=U(d,vec2((min(max(e.x,e.y),0.)+length(max(e,0.))-.06)*s,m));}
#elif T==4
 p.y+=.05;p.yz=r2(-.1)*p.yz;float x=abs(p.x);float cu=.2*sin(clamp(x/1.08,0.,1.)*3.14159*.82)+.03;
 float pg=max(max(abs(p.y-cu*.55)-(.075+cu*.42),abs(p.z)-.72),max(x-1.02,.012-x))*.6;pg+=.002*sin(p.y*90.)*step(.7,abs(p.z)+step(1.,x));d=vec2(pg-.008,0.);
 d=U(d,vec2(bx(vec3(x-.55,p.y+.09,p.z),vec3(.55,.026,.79),.02),1.));
 d=U(d,vec2(bx(p-vec3(.46,.0,.74),vec3(.055,.012,.24),.008),1.));
#elif T==6
 float a=atan(p.y,p.x)+uTurn,k=floor(a/.5236+.5),b=a-k*.5236,r=length(p.xy);vec3 q=vec3(r*cos(b)-.95,r*sin(b),p.z);
 float big=step(abs(mod(k,3.)),.5);d=vec2(bx(q,vec3(.12,.19,.17+.06*big),.03)*.85,0.);
 d=U(d,vec2(length(vec2(r-.95,p.z))-.075,1.));
 float s=mod(a+.7854,1.5708)-.7854;vec3 w=vec3(r*cos(s),r*sin(s),p.z);d=U(d,vec2(bx(w-vec3(.5,0,0),vec3(.4,.035,.035),.01)*.9,0.));
 vec3 c=p.xzy;d=U(d,vec2(cy(c,.2,.34,.03),0.));d=U(d,vec2(cy(c-vec3(0,.36,0),.14,.12,.02),1.));
 d=U(d,vec2(cap(p,vec3(0,0,.45),vec3(0,0,.86),.09),0.));d=U(d,vec2(cy(c+vec3(0,.4,0),.13,.1,.02),1.));
#else
 vec3 n=vec3(0,.02,1.25),l=vec3(-.92,.2,-.85),r=vec3(.92,.2,-.85),m=vec3(0,.02,-.62),k=vec3(0,-.46,-.72),a=vec3(-.13,.12,-.78),b=vec3(.13,.12,-.78);
 d=vec2(min(tri(p,n,l,a),tri(p,n,r,b))-.012,0.);d=U(d,vec2(min(tri(p,n,a,k),tri(p,n,b,k))-.012,1.));
#endif
 return d;}
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float sb(vec3 d,vec3 c,vec3 u,vec2 s,float f){float k=dot(d,c);if(k<=0.)return 0.;vec3 q=d/k-c;vec3 v=cross(c,u);vec2 a=abs(vec2(dot(q,v),dot(q,u)))-s;return smoothstep(f,-f,max(a.x,a.y));}
vec3 env(vec3 d){vec3 c=mix(vec3(.03,.036,.055),vec3(.16,.19,.26),smoothstep(-.4,1.,d.y));
 c+=vec3(1.,.97,.92)*2.6*sb(d,normalize(vec3(-.75,.75,.6)),normalize(vec3(.4,.8,-.5)),vec2(.42,.7),.18);
 c+=vec3(.42,.6,1.)*1.3*sb(d,normalize(vec3(.95,.15,-.1)),vec3(0,1,0),vec2(.22,.95),.16);
 c+=vec3(.8,.88,1.)*.5*sb(d,normalize(vec3(.1,1.,-.2)),vec3(1,0,0),vec2(.9,.3),.3);return c;}
void main(){vec3 sum=vec3(0);float al=0.;
 float yw=float(${VIEW[0]})${type === 6 ? '' : '+uTurn'},pt=float(${VIEW[1]}),z=float(${VIEW[2]});
 for(int s=0;s<2;s++){vec2 u=(gl_FragCoord.xy+vec2(s,s)*.5-R*.5)/R.y*2.;
 vec3 ro=vec3(0,0,5.6),rd=normalize(vec3(u*.255/z,-1.));ro.yz=r2(pt)*ro.yz;rd.yz=r2(pt)*rd.yz;ro.xz=r2(yw)*ro.xz;rd.xz=r2(yw)*rd.xz;
 float t=3.6;vec2 h;bool hit=false;for(int i=0;i<90;i++){h=map(ro+rd*t);if(h.x<.0012){hit=true;break;}t+=h.x*.88;if(t>7.8)break;}
 if(hit){vec3 p=ro+rd*t,n=nor(p),rf=reflect(rd,n);float ao=0.;for(int i=1;i<5;i++){float d=.07*float(i);ao+=(d-map(p+n*d).x)/float(i)*1.5;}ao=clamp(1.-ao,0.,1.);
  vec3 wr=rf,wn=n;wr.xz=r2(-yw)*wr.xz;wn.xz=r2(-yw)*wn.xz;wr.yz=r2(-pt)*wr.yz;wn.yz=r2(-pt)*wn.yz;
  bool gold=h.y>.5;float fr=pow(1.-max(dot(-rd,n),0.),5.);
  vec3 f0=gold?vec3(.93,.72,.42):vec3(.09,.115,.17);vec3 df=gold?vec3(.30,.20,.085):vec3(.05,.07,.115);
  float occ=1.;float tt=.03;for(int i=0;i<24;i++){float d=map(p+rf*tt).x;if(d<.002){occ=.18;break;}tt+=max(d,.02);if(tt>2.)break;}
  float key=max(dot(wn,normalize(vec3(-.6,.75,.6))),0.),fill=.5+.5*wn.y;
  #if T==4
  if(!gold){f0=vec3(.05);df=vec3(.60,.63,.68);}
  #endif
  vec3 R1=vec3(0);for(int j=0;j<6;j++){vec3 q=fract(sin(vec3(j*7,j*13+5,j*3+11))*43758.5)-.5;R1+=env(normalize(wr+q*.22));}R1/=6.;
  vec3 c=df*(key*1.5+fill*.4)*ao+(f0+(1.-f0)*fr*.6)*R1*occ*mix(.45,1.,ao);
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);sum+=pow(c,vec3(1./2.2));al+=1.;}}
 o=vec4(sum*.5,al*.5);}`;

    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
        const shader = gl.createShader(kind);
        gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    const parallel = gl.getExtension('KHR_parallel_shader_compile');

    let turn, raf = 0, last = 0, clock = 0, seen = true;
    function start() { // wait for the driver without blocking the page
        if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) { setTimeout(start, 60); return; }
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        const size = Math.min(320, Math.round(holder.clientWidth * 0.6)) || 320;
        canvas.width = canvas.height = size;
        gl.viewport(0, 0, size, size);
        gl.useProgram(program);
        gl.uniform2f(gl.getUniformLocation(program, 'R'), size, size);
        turn = gl.getUniformLocation(program, 'uTurn');
        draw(0);
        holder.appendChild(canvas);
        holder.classList.add('is-live');
        new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; wake(); }).observe(holder);
        document.addEventListener('visibilitychange', wake);
        reduced.addEventListener('change', wake);
    }
    function draw(time) { // the ship's ring keeps turning; the other models sway
        gl.uniform1f(turn, type === 6 ? time * 0.12 : Math.sin(time * 0.4) * 0.2);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function wake() {
        cancelAnimationFrame(raf);
        last = 0;
        if (seen && !document.hidden && !reduced.matches) raf = requestAnimationFrame(frame);
    }
    function frame(now) {
        raf = requestAnimationFrame(frame);
        if (last && now - last < 31) return;
        clock += last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        draw(clock);
    }
    canvas.addEventListener('webglcontextlost', () => { // back to the still image
        cancelAnimationFrame(raf);
        holder.classList.remove('is-live');
        canvas.remove();
    });
    start();
})();
