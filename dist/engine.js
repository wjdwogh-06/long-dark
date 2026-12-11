// Shared, indexed triangle geometry for WebGL and the software renderer.
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),A=v=>Array.isArray(v)?V(...v):v;
const world3=new T.Object3D(),cam=new T.PerspectiveCamera(60,1,.123,4000),vp=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere();
function group(parent,x=0,y=0,z=0){
 const n=new T.Object3D();n.position.set(x,y,z);if(parent)parent.add(n);n.batches={};return n
}
const rgb=c=>Array.isArray(c)?c:[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
function batch(n,k){
 return n.batches[k]||(n.batches[k]={k:+k,v:[],i:[]})
}
function vertex(b,p,n,c,u,v){b.v.push(p.x,p.y,p.z,n.x,n.y,n.z,...rgb(c),u,v)}
function geom(n,shape,pos,c,k=3,rot=null,factors=null,uvMul=[1,1,0,0]){
 let b=batch(n,k),base=b.v.length/11;
 let {position,normal,uv}=shape.attributes,p=V(),normalV=V(),rotation=!rot?null:rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot));
 let a=A(pos),f=factors&&A(factors),cc=typeof c==='function'?null:rgb(c);
 for(let j=0;j<position.count;j++){
 p.fromBufferAttribute(position,j);normalV.fromBufferAttribute(normal,j);
 if(f){p.multiply(f);normalV.divide(f).normalize()}
 if(rotation){p.applyQuaternion(rotation);normalV.applyQuaternion(rotation)}
 p.add(a);
 let u=uv?uv.getX(j):0,v=uv?uv.getY(j):0;
 vertex(b,p,normalV,cc||c(p,normalV,u,v),u*uvMul[0]+(uvMul[2]||0),v*uvMul[1]+(uvMul[3]||0))
 }
 if(shape.index)for(let i of shape.index.array)b.i.push(i+base);else for(let i=0;i<position.count;i++)b.i.push(base+i)
}
const white=0xffffff,boxGeo=new T.BoxGeometry(1,1,1);
function box(n,p,d,c,k=3,a=null,uv){geom(n,boxGeo,p,c,k,a,d,uv)}
function rod(n,from,to,r1,r2,c,k=3,count=10,uv){
 let a=A(from),b=A(to),v=b.clone().sub(a);
 geom(n,new T.CylinderGeometry(r2,r1,v.length(),count,1,false),a.clone().lerp(b,.5),c,k,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()),null,uv)
}
function pipe(n,arr,r,c,k=3,segments=12,rounds=6,closed=false){
 geom(n,new T.TubeGeometry(new T.CatmullRomCurve3(arr.map(A),closed),segments,r,rounds,closed),[0,0,0],c,k)
}
const pow=(x,e)=>Math.sign(x)*abs(x)**e;
function soft(n,p,d,c,k=0,curv=.78,tilt=null,fold=0,res=16){
 let mesh=new T.SphereGeometry(1,res,round(res*.7)),attr=mesh.attributes.position;
 for(let i=0;i<attr.count;i++){
 let x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
 let amt=1+fold*(.47*cos(28*y+8*z)+.28*sin(9*x+13*z-4*y)+.25*sin(22*y+4*x));
 attr.setXYZ(i,pow(x,curv)*amt,pow(y,curv),pow(z,curv)*amt)
 }
 mesh.computeVertexNormals();geom(n,mesh,p,c,k,tilt,d.map(x=>x*.5))
}
function quad(n,k,points,c,normal=null,uv=[[0,0],[1,0],[1,1],[0,1]]){
 let b=batch(n,k),i=b.v.length/11,q=points.map(A),nv=normal?A(normal).clone().normalize():q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize();
 for(let j=0;j<4;j++)vertex(b,q[j],nv,typeof c==='function'?c(j):c,...uv[j]);
 b.i.push(i,i+1,i+2,i,i+2,i+3)
}
const sun=V(.79,.5,.35).normalize(),textures={},draws=[];
let gl,program,uniforms={},shadowTex,fbo,hasShadow=false,depthVP=new T.Matrix4(),lightCam=new T.OrthographicCamera(-5,5,5,-5,1,55),softctx,sceneImage,zmap,rendererError='';
function installTexture(k,source,w,h=w,update=false){
 let c=canvas(w,h),q=c.getContext('2d');
 q.drawImage(source,0,0,w,h);
 if(gl){
 let t=textures[k]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,update?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
 if(!update)gl.generateMipmap(gl.TEXTURE_2D);
 if([1,2,7,17].includes(k)){let e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 }else textures[k]={w,h,p:new Uint32Array(q.getImageData(0,0,w,h).data.buffer)}
}
function updateTexture(k,c){
 if(gl){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[k]);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c)}
 else textures[k].p=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
}
function prepare(b){
 if(b.done)return;
 if(b.v.length/11>=65536)throw Error('Geometry too large '+b.k);
 b.done=true;b.v=new Float32Array(b.v);b.i=new Uint16Array(b.i);
 if(gl){
 b.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.bufferData(gl.ARRAY_BUFFER,b.v,gl.STATIC_DRAW);
 b.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b.i,gl.STATIC_DRAW);
 if(b.s){b.s=new Float32Array(b.s);b.sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.sb);gl.bufferData(gl.ARRAY_BUFFER,b.s,gl.STATIC_DRAW)}
 }}
function collect(n,inside=0,hero=false,shadow=false){
 if(!n.visible)return;
 if(n.radius){sphere.center.setFromMatrixPosition(n.matrixWorld);sphere.center.y+=n.center||0;sphere.radius=n.radius;
 if(!frustum.intersectsSphere(sphere))return}
 inside=n.room??inside;hero=hero||n.hero;shadow=shadow||n.cast;
 for(let b of Object.values(n.batches||{})){
 prepare(b);draws.push({b,m:n.matrixWorld,inside,hero,shadow,j:n.joints})
 }
 for(let a of n.children)collect(a,inside,hero,shadow)
}
const vertShader=`
attribute vec3 pos,nor,col;
attribute vec2 uv;
attribute vec4 sj,sw;
uniform mat4 VP,M,LS,B[16];
uniform float mat,storm,now,depthPass,skin;
varying vec3 w,n,c;
varying vec2 t;
varying vec4 sc;
void main(){
 vec4 lp=vec4(pos,1.);vec3 ln=nor;
 if(skin>.5){mat4 S=B[int(sj.x)]*sw.x+B[int(sj.y)]*sw.y+B[int(sj.z)]*sw.z+B[int(sj.w)]*sw.w;lp=S*lp;ln=mat3(S)*nor;}
 vec4 p=M*lp;
 if(mat==20.)p.x+=pow(max(0.,lp.y),2.)*(.09+.34*storm)*sin(now*1.8+p.x*.17+p.z*.13);
 if(mat==2.)p.x+=pow(max(0.,pos.y),2.)*(.09+.34*storm)*sin(now*1.8+p.x*.17+p.z*.13);
 if(mat==16.)p.z+=uv.x*.094*sin(now*(6.+6.*storm)+uv.x*10.);
 w=p.xyz;n=normalize(mat3(M)*ln+vec3(.000001));c=col;t=vec2(uv.x,1.-uv.y);
 sc=LS*p;gl_Position=depthPass>.5?sc:VP*p;
}`;
const fragShader=`
precision highp float;
uniform sampler2D tex,detail,sm;
uniform vec3 eye,sun,player,camp,lightPos,firePos,origin;
uniform float mat,storm,night,gold,room,lit,heat,depthPass,caster,shadows,now;
varying vec3 w,n,c;
varying vec2 t;
varying vec4 sc;
float shadowing(){
 vec3 p=sc.xyz*.5+.5;
 if(shadows<.5||abs(p.x-.5)>.496||abs(p.y-.5)>.496)return 0.;
 float d=0.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
 vec2 z=texture2D(sm,p.xy+vec2(float(a),float(b))*.00112).rg;
 d+=step(z.x+z.y/255.+(caster>.5?.00096:.00031),p.z);}
 return d/9.;
}
void main(){
 vec4 source=texture2D(tex,t);
 if(source.a<((mat==2.||mat==18.)?.22:.33))discard;
 if(depthPass>.5){
 float v=gl_FragCoord.z*255.;
 gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);return;}
 vec3 N=normalize(n);
 vec3 ray=eye-w;float dist=length(ray);
 vec3 V=ray/max(.001,dist);
 float up=N.y;
 vec3 color=c*source.rgb;
 bool snow=mat==7.||mat==14.;
 if(snow||mat==10.){
 vec3 micro=texture2D(detail,w.xz*.44+w.xy*.123).rgb-.5;
 vec3 drift=texture2D(detail,w.xz*.083).rgb-.5;
 N=normalize(N+vec3(micro.x*.25+drift.y*.13,0.,micro.z*.36+drift.z*.18));
 color*=1.+micro.y*.13+drift.y*.07;
 }
 if(mat==0.||mat==11.||mat==16.){
 float pattern=texture2D(detail,t*2.).y;
 N=normalize(N+vec3(.15,-.11,.13)*(pattern-.5));
 color*=.9+pattern*.19;
 if(mat==11.)color=mix(color,vec3(.85,.90,.92),min(.8,max(0.,up*.7+pattern-.91)*2.1));
 }
 if(mat==1.)N=normalize(N+vec3(.09,.54,.09)*(source.r-.38));
 float sunPower=1.-storm*.88;
 float shadow=shadowing()*sunPower;if(caster>.5)shadow*=.65*smoothstep(.25,.8,dot(N,sun));
 float incidence=max(0.,dot(N,sun));
 vec3 hemi=mix(vec3(.29,.32,.41),vec3(.56,.67,.85),clamp(.5+.48*N.y,0.,1.));
 vec3 light=hemi+vec3(.91,.62,.31)*incidence*(1.-shadow)*sunPower;
 light*=1.-.15*shadow;
 if(mat==2.||mat==18.)light=mix(light,vec3(.88,.96,1.),.46);
 if(mat==7.)light*=1.-.34*exp(-length(w.xz-player.xz)*3.2);
 if(mat==13.)light=vec3(1.);
 float lampBeam=clamp(1.-dist/12.,0.,1.);
 light=mix(light,vec3(.14,.2,.30)+vec3(.45,.42,.33)*lampBeam,night);
 vec3 hot=camp-w+vec3(0,.44,0);
 light+=vec3(1.3,.59,.155)*(.56+.62*max(dot(N,normalize(hot)),0.))*(1.+.067*sin(now*13.))/(.54+.42*dot(hot,hot));
 if(room>.5){
 vec3 L=lightPos-w,F=firePos-w;
 light=vec3(.32,.39,.48)*(1.-night*.53)*(.94+.26*up)+vec3(.12,.08,.04);
 light+=vec3(.69,.48,.30)*(.39+.78*max(dot(N,normalize(L)),0.))/(.36+.30*dot(L,L));
 light+=vec3(1.02,.46,.125)*heat*(.4+max(dot(N,normalize(F)),0.))/(.48+.28*dot(F,F));
 float bounds=max(0.,min(3.2-abs(w.x),min(-w.z,w.z+5.86)));
 light*=.81+.19*smoothstep(0.,1.36,bounds);
 if(caster<.5){
 light*=1.-.41*exp(-distance(w,player)*3.1);
 if(w.y-origin.y<.26&&origin.x==0.)light*=.52+.48*smoothstep(.15,1.48,min(bounds,w.z+5.11));
 }
 if(w.y-origin.y>4.75)light*=.62;
 }
 float edge=pow(1.-abs(dot(N,V)),3.);
 vec3 spec=vec3(.52,.68,.84)*edge*(mat==0.||mat==11.?.16:.058);
 if(mat==4.||mat==5.) {
 vec3 R=reflect(-V,N);
 spec+=vec3(.51,.64,.78)*(.10+.48*edge)+vec3(.38,.27,.16)*pow(max(dot(R,sun),0.),40.);
 if(mat==5.)spec+=vec3(.93,.53,.19)*smoothstep(-.1,.05,R.y+.06*sin(R.x*27.))*.51;
 }
 if(snow)spec+=vec3(.84,.85,.85)*pow(max(0.,dot(normalize(sun+V),N)),40.)*.2;
 if(mat!=6.&&mat!=12.)color=color*light+spec*(1.-night*.53);
 if(mat==19.){
 color=mix(vec3(.12,.21,.32)+pow(max(V.y+.48,0.),2.)*.24,vec3(.94,.51,.13),.22+.47*max(heat,night));
 }
 if(mat==13.)color+=pow(max(0.,dot(-V,normalize(vec3(.79,.25,.35)))),18.)*vec3(.78,.39,.16)*(1.-night);
 if(room<.5){
 float direct=incidence*(1.-shadow)*sunPower;
 color*=mix(vec3(1.),mat==13.?vec3(1.19,.79,.72):mix(vec3(.75,.66,.97),vec3(1.39,.82,.52),min(1.,direct*2.)),gold);
 if(mat==0.||mat==11.)color+=edge*direct*vec3(.38,.25,.146)*(1.-night);
 }
 if(mat==6.)color*=lit;
 float fog=mat==13.?storm*.94:1.-exp(-max(0.,dist-6.)*(.0048/(1.+dist*.0029)+storm*.025));
 color=mix(color,mix(mix(vec3(.573,.687,.80),vec3(.805,.556,.595),gold),vec3(.078,.127,.213),night),fog);
 color=max(color,vec3(0.));gl_FragColor=vec4(min(vec3(.81),color)+.19*(1.-exp(-max(vec3(0.),color-.81)*5.26)),1.);
}`;
function initGL(){
 let el=$('world');
 try{
 gl=el.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 없음');
 program=gl.createProgram();
 for(let [type,src] of [[gl.VERTEX_SHADER,vertShader],[gl.FRAGMENT_SHADER,fragShader]]){
 let q=gl.createShader(type);gl.shaderSource(q,src);gl.compileShader(q);
 if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));
 gl.attachShader(program,q)}
 ['pos','nor','col','uv','sj','sw'].forEach((k,i)=>gl.bindAttribLocation(program,i,k));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 for(let k of 'VP M LS B mat storm now night gold room lit heat depthPass caster shadows tex detail sm player eye sun camp lightPos firePos origin skin'.split(' '))uniforms[k]=gl.getUniformLocation(program,k);
 for(let j=0;j<4;j++)gl.enableVertexAttribArray(j);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
 shadowTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
 fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,shadowTex,0);
 let rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
 hasShadow=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 el.addEventListener('webglcontextlost',e=>{e.preventDefault();if(playing)save();panel('loading','그래픽 복구',note('그래픽 연결이 끊겼습니다. 다시 열고 이어서 플레이하세요.')+cta('다시 열기','location.reload()'),true)})
 }catch(e){
 rendererError=e.message;if(gl){console.warn(e);let n=el.cloneNode();el.replaceWith(n);el=n}
 gl=null;softctx=el.getContext('2d',{alpha:false})
 }}
function drawGL(c,now){
 let shadow=hasShadow&&prefs.quality!==0&&!s.inside;
 const u=uniforms,val=(k,v)=>gl.uniform1f(u[k],v),vec=(k,v)=>gl.uniform3f(u[k],v.x,v.y,v.z),mat=(k,v)=>gl.uniformMatrix4fv(u[k],false,v.elements);
 lightCam.position.copy(actor.position).addScaledVector(sun,25);lightCam.lookAt(actor.position);lightCam.updateMatrixWorld();
 depthVP.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse);
 vec('lightPos',sceneLamp);vec('firePos',sceneHeater);vec('origin',roomOrigin);
 vec('camp',s.camp?.fuel?fireRing.position:V(0,-500,0));vec('player',actor.position);vec('eye',cam.position);vec('sun',sun);mat('VP',vp);mat('LS',depthVP);
 val('storm',c.storm);val('now',now%5000);val('night',c.night);val('gold',c.gold);val('heat',s.fire?1+.068*sin(now*11):0);val('lit',1);val('shadows',+shadow);
 // Early depth rejection is most effective when the nearest objects are submitted first.
 for(let e of draws){let q=e.m.elements;e.distance=e.b.k===13?1e6:(cam.position.x-q[12])**2+(cam.position.z-q[14])**2}
 draws.sort((a,b)=>a.distance-b.distance);
 gl.uniform1i(u.tex,0);gl.uniform1i(u.detail,1);gl.uniform1i(u.sm,2);
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[17]);
 for(let pass=+shadow;pass>=0;pass--){
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,pass?textures[3]:shadowTex);gl.activeTexture(gl.TEXTURE0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,pass?fbo:null);gl.viewport(0,0,pass?1024:W,pass?1024:H);
 if(pass)gl.clearColor(1,1,1,1);else gl.clearColor(.39,.58,.73,1);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);val('depthPass',pass);let previous,skinOn=0;val('skin',0);
 for(let {b,m,inside,hero,shadow:casts,j} of draws){
 if(!pass&&hero)continue;
 if(pass&&(!casts||!hero&&dist(s,places[0])>12))continue;
 if(previous!==b){
 previous=b;gl.bindBuffer(gl.ARRAY_BUFFER,b.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ib);
 for(let a=0;a<4;a++)gl.vertexAttribPointer(a,a===3?2:3,gl.FLOAT,false,44,a*12);
 // 뼈대 모델: 관절 번호·가중치 버퍼를 4·5번 속성에 붙인다
 if(b.sb){gl.bindBuffer(gl.ARRAY_BUFFER,b.sb);if(!skinOn){gl.enableVertexAttribArray(4);gl.enableVertexAttribArray(5)}gl.vertexAttribPointer(4,4,gl.FLOAT,false,32,0);gl.vertexAttribPointer(5,4,gl.FLOAT,false,32,16)}
 if(!!b.sb!==!!skinOn){skinOn=b.sb?1:0;if(!skinOn){gl.disableVertexAttribArray(4);gl.disableVertexAttribArray(5)}val('skin',skinOn)}
 val('mat',b.k);gl.bindTexture(gl.TEXTURE_2D,textures[b.k]||textures[3])}
 if(b.sb&&j)gl.uniformMatrix4fv(u.B,false,j);
 mat('M',m);val('room',inside);val('caster',+!!hero);
 gl.drawElements(gl.TRIANGLES,b.i.length,gl.UNSIGNED_SHORT,0)
 }
 if(skinOn){gl.disableVertexAttribArray(4);gl.disableVertexAttribArray(5);val('skin',0)}}
}
// Perspective-correct software rasterizer for browsers without WebGL.
const cpu=new Float32Array(65539*9),cv=new T.Matrix4(),tempPoint=V();
let targetPixels,fogr,fogg,fogb;
function drawSoft(climate,now){
 let {storm,night,gold}=climate;
 fogr=146-night*125+gold*59;fogg=175-night*143-gold*34;fogb=204-night*150-gold*51;
 targetPixels=new Uint32Array(sceneImage.data.buffer);targetPixels.fill(0xffad936d);zmap.fill(0);
 const eye=cam.position;
 for(let e of draws){let a=e.m.elements;e.d=e.b.k===13?1e6:(a[12]-eye.x)**2+(a[14]-eye.z)**2}
 draws.sort((a,b)=>a.d-b.d);
 for(let {m,b,inside} of draws){
 const a=b.v,k=b.k,ls=b.i,tx=textures[k]||textures[3],q=m.elements,im=cv.multiplyMatrices(cam.matrixWorldInverse,m).elements;
 const sc=1/Math.hypot(q[0],q[1],q[2]),ax=actor.position.x,az=actor.position.z;
 let any=false;
 for(let i=0,o=0;i<a.length;i+=11,o+=9){
 let x=a[i],y=a[i+1],z=a[i+2];
 let vx=x*im[0]+y*im[4]+z*im[8]+im[12],vy=x*im[1]+y*im[5]+z*im[9]+im[13],d=-(x*im[2]+y*im[6]+z*im[10]+im[14]);
 cpu[o]=vx;cpu[o+1]=vy;cpu[o+2]=d;any||=d>.044;
 let wx=x*q[0]+y*q[4]+z*q[8]+q[12],wy=x*q[1]+y*q[5]+z*q[9]+q[13],wz=x*q[2]+y*q[6]+z*q[10]+q[14];
 x=a[i+3];y=a[i+4];z=a[i+5];
 let nx=(q[0]*x+q[4]*y+q[8]*z)*sc,ny=(q[1]*x+q[5]*y+q[9]*z)*sc,nz=(q[2]*x+q[6]*y+q[10]*z)*sc;
 let ds=Math.sqrt(vx*vx+vy*vy+d*d),sun=max(0,nx*.79+ny*.5+nz*.35)*(1-.88*storm),
 rr=.411+.126*ny+.868*sun,gg=.49+.161*ny+.617*sun,bb=.61+.207*ny+.326*sun;
 if(k===2||k===18){rr=.48*rr+.47;gg=.48*gg+.49;bb=.48*bb+.52}
 if(k===13)rr=gg=bb=1;
 if(night>.001){let beam=clamp(1-ds/12);rr+=(.14+.45*beam-rr)*night;gg+=(.20+.42*beam-gg)*night;bb+=(.3+.33*beam-bb)*night}
 if(s.camp?.fuel){
 let rad=1/(.64+.51*((wx-s.camp.x)**2+(wz+s.camp.y)**2+(wy-fireRing.position.y-.4)**2));
 rr+=rad;gg+=rad*.51;bb+=rad*.15
 }
 if(inside){
 let lamp=.8/(.41+.31*((wx-sceneLamp.x)**2+(wy-sceneLamp.y)**2+(wz-sceneLamp.z)**2)),heat=s.fire?1/(.42+.29*((wx-sceneHeater.x)**2+(wy-sceneHeater.y)**2+(wz-sceneHeater.z)**2)):0;
 let v=(1-night*.49)*(.8+.34*ny+.13*nx);
 lamp*=.64+.37*max(0,nx*.74-nz*.72);
 heat*=.51+.48*max(0,-nx*.74-nz*.72);
 rr=.49*v+lamp+heat;gg=.53*v+.61*lamp+.5*heat;bb=.62*v+.32*lamp+.19*heat
 }
 if(gold&&!inside){rr*=1+gold*(k===13?.19:.64*min(1,sun*2)-.25);gg*=1-gold*.245;bb*=1-gold*(k===13?.28:min(1,sun*2)*.449+.03)}
 if(k===19){rr=s.fire?3:1.38;gg=s.fire?1.48:1;bb=.75}
 if(k===6||k===12)rr=gg=bb=1;
 let fog=k===13?storm*.94:1-exp(-max(0,ds-6)*(.0048/(1+ds*.0029)+storm*.025));
 let spec=0;
 if(k===0||k===4||k===5||k===11){
 let edge=clamp(1-abs((nx*(eye.x-wx)+ny*(eye.y-wy)+nz*(eye.z-wz))/(ds+.001)));
 spec=k===5?.09+.47*max(0,ny):k===4?.07+.45*edge**3:.11*edge**3
 }
 cpu[o+3]=(rr*a[i+6]+spec*.8)*(1-fog);cpu[o+4]=(gg*a[i+7]+spec*.9)*(1-fog);cpu[o+5]=(bb*a[i+8]+spec)*(1-fog);cpu[o+6]=a[i+9]*tx.w;cpu[o+7]=(1-a[i+10])*tx.h;cpu[o+8]=fog
 }
 if(!any)continue;
 for(let j=0;j<ls.length;j+=3){
 let a=ls[j]*9,b=ls[j+1]*9,c=ls[j+2]*9,aa=cpu[a+2]>.044,ab=cpu[b+2]>.044,ac=cpu[c+2]>.044;
 if(aa&&ab&&ac)triangle(a,b,c,tx,k);
 else if(aa||ab||ac){
 let verts=[a,b,c],order=[],tmp=65536*9;
 for(let l=0;l<3;l++){
 let a=verts[l],b=verts[(l+1)%3],d=cpu[a+2],t=cpu[b+2];
 if(d>.044)order.push(a);
 if((d>.044)!==(t>.044)){
 for(let n=0;n<9;n++)cpu[tmp+n]=cpu[a+n]+(cpu[b+n]-cpu[a+n])*(.044-d)/(t-d);
 order.push(tmp);tmp+=9
 }}
 triangle(order[0],order[1],order[2],tx,k);
 if(order.length===4)triangle(order[0],order[2],order[3],tx,k)
 }}
 }
 softctx.putImageData(sceneImage,0,0)
}
function triangle(a,b,c,t,k){
 let m=cpu,q0=1/m[a+2],q1=1/m[b+2],q2=1/m[c+2],
 x0=W*.5+m[a]*q0*focal,x1=W*.5+m[b]*q1*focal,x2=W*.5+m[c]*q2*focal,
 y0=H*.5-m[a+1]*q0*focal,y1=H*.5-m[b+1]*q1*focal,y2=H*.5-m[c+1]*q2*focal;
 let xlo=max(0,Math.ceil(min(x0,x1,x2))),xhi=min(W-1,floor(max(x0,x1,x2))),ylo=max(0,Math.ceil(min(y0,y1,y2))),yhi=min(H-1,floor(max(y0,y1,y2)));
 if(xlo>xhi||ylo>yhi)return;
 let det=(x0-x2)*(y1-y2)-(x1-x2)*(y0-y2);
 if(abs(det)<.022)return;
 let dx=(y1-y2)/det,dy=(x2-x1)/det,ex=(y2-y0)/det,ey=(x0-x2)/det;
 let u=m[a+6],v=m[a+7],u1=m[b+6],v1=m[b+7],u2=m[c+6],v2=m[c+7],w=t.w,wm=w-1,hm=t.h-1;
 for(let y=ylo;y<=yhi;y++){
 let A=(xlo-x2)*dx+(y-y2)*dy,B=(xlo-x2)*ex+(y-y2)*ey;
 let lo=0,hi=xhi-xlo;
 if(hi>35){
 if(dx>0)lo=max(lo,-A/dx);else if(dx<0)hi=min(hi,-A/dx);
 if(ex>0)lo=max(lo,-B/ex);else if(ex<0)hi=min(hi,-B/ex);
 let f=-dx-ex;
 if(f>0)lo=max(lo,(A+B-1)/f);else if(f<0)hi=min(hi,(A+B-1)/f);
 lo=floor(lo);hi=Math.ceil(hi);A+=dx*lo;B+=ex*lo;
 }
 for(let p=y*W+xlo+lo,end=y*W+xlo+hi;p<=end;p++,A+=dx,B+=ex){
 let C=1-A-B;if(A<-.00002||B<-.00002||C<-.00002)continue;
 let L=q0*A,M=q1*B,N=q2*C,depth=L+M+N;
 if(depth<=zmap[p])continue;
 L/=depth;M/=depth;N=1-L-M;
 let U=u*L+u1*M+u2*N,V=v*L+v1*M+v2*N;
 let val=t.p[(floor(U)&wm)+w*(floor(V)&hm)];if((val>>>24)<63)continue;
 zmap[p]=depth;
 let fog=L*m[a+8]+M*m[b+8]+N*m[c+8],
 red=(val&255),green=(val>>8)&255,blue=(val>>16)&255;
 if(k===7){
 let j=(floor(U)&wm)+w*(floor(V)&hm),r=U-floor(U),v=V-floor(V);
 let lum=((val&255)*(1-r)+(t.p[j+1]&255)*r)*(1-v)+((t.p[j+w]&255)*(1-r)+(t.p[j+w+1]&255)*r)*v;
 let dis=(U/w*1500-750-s.x)**2+(V/w*1500-600-s.y)**2;
 let l=lum-red+(noise[((U*12&255)<<8)+(V*11&255)]-9)*.71-(dis<1?56*(1-dis)**2:0);
 red+=l;green+=l*.83;blue+=l*.58
 }
 red=min(255,max(0,red*(m[a+3]*L+m[b+3]*M+m[c+3]*N)+fog*fogr));
 green=min(255,max(0,green*(m[a+4]*L+m[b+4]*M+m[c+4]*N)+fog*fogg));
 blue=min(255,max(0,blue*(m[a+5]*L+m[b+5]*M+m[c+5]*N)+fog*fogb));
 targetPixels[p]=0xff000000|(blue<<16)|(green<<8)|red
 }}
}
