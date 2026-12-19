'use strict';
const T=THREE,$=id=>document.getElementById(id),PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),v3=(...a)=>new T.Vector3(...a);
const glyphs={
 sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 4q8 8 0 16"/>',
 muted:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 play:'<path fill="currentColor" d="M6 3.5 20 12 6 20.5z"/>',
 pad:'<path d="M7 5h10q4 0 5 8l.5 3q.5 6-6-1h-9q-6.5 7-6 1L2 13q1-8 5-8zM5 10.5h5m-2.5-2.5v5m7.5-1.5h.4m2-2h.4"/>',
 gear:'<circle cx="12" cy="12" r="3.5"/><path d="m10 2-.7 2.2-2 .9-2.1-.8-2.3 3L4 9l-.5 2-1.8 1v2.4l2.3 1 .9 1.8-.6 2 3 2.1 2.2-1.5 1.5.4.9 2.1 3.2-.4.5-2.3 1.8-1 2.1.6 2.1-3-1.5-2 .4-2 1.8-.9-.5-3.1-2.3-.6-1.2-1.7.3-2-3-1.4-1.6 1.3-1.5-.1L13 2z"/>',
 phones:'<path d="M2 14v-2a10 10 0 0 1 20 0v2"/><rect x="2" y="12" width="5" height="9" rx="2"/><rect x="17" y="12" width="5" height="9" rx="2"/>',
 battery:'<path d="M1 6h19v12H1zm22 4v4M5 9v6m4-6v6m4-6v6m4-6v6"/>',
 tape:'<rect x="1" y="5" width="22" height="14" rx="1"/><circle cx="7" cy="11" r="2.6"/><circle cx="17" cy="11" r="2.6"/><path d="M7 14h10m-12 5 1-2h12l1 2"/>',
 run:'<circle cx="16" cy="4" r="2"/><path d="M6 11l2-4 6 1 3 5 5-1M13 8l-4 7 6 2 1 5M8 17l-2 3H2"/>',
 flash:'<path d="m14 2-11 12h8l-1 8 11-13h-8z"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+glyphs[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
let seed=714312;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const maze=[
'###############',
'#.....#.....#.#',
'#.###.#.###.#.#',
'#.#...#...#...#',
'#.#.#####.###.#',
'#...#.....#...#',
'###.#.#.###.#.#',
'#.....#.....#.#',
'#.###.#.###.#.#',
'#...#...#...#.#',
'###.###.#.###.#',
'#...#.....#...#',
'#.###.#.#.#.#.#',
'#.....#.#...#.#',
'###############'];
const S=3.15,H=3.05,dirs=[[0,-1],[1,0],[0,1],[-1,0]],open=(i,j)=>maze[j]?.[i]==='.',cell=x=>Math.round(x/S);
const player={x:7*S,z:13*S,yaw:0,pitch:0}, tapes=[],lights=[],flares=[],barriers=[];
let scene,camera,renderer,atlas,worldMat,actorMat,shadow,reflection,lampCam,mirrorCam,depthMaterial,post,screenQuad,mainBuffer,ghost,uniforms,shock=0;
let settings={sound:true,volume:.58,sens:1,gamma:1,quality:1,easy:false,soft:false};
try{Object.assign(settings,JSON.parse(localStorage.dair1||'{}'))}catch{}
function bakeAtlas(){
 const cv=document.createElement('canvas');cv.width=cv.height=3072;
 const c=cv.getContext('2d'),src=$('atlasSource'),k=src.naturalWidth/2;
 function tile(n,bg){c.setTransform(1,0,0,1,(n%6)*512,Math.floor(n/6)*512);c.fillStyle=bg;c.fillRect(0,0,512,512)}
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function label(str,size,x,y,col,font='Arial'){c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='900 '+size+'px '+font+', "Malgun Gothic",sans-serif';c.fillText(str,x,y,483)}
 for(let n=0;n<4;n++){tile(n,'#fff');c.drawImage(src,n%2*k+2,Math.floor(n/2)*k+2,k-4,k-4,0,0,512,512)}
 tile(4,'white');tile(5,'#000');c.drawImage($('faceSource'),0,0,512,512);
 tile(6,'#b40806');c.save();c.scale(1,2.7);label('ON AIR',121,256,103,'#fff4dc');c.restore();
 tile(7,'#056853');c.save();c.scale(1,2.5);label('비상구   EXIT',92,256,104,'#e4fff3');c.restore();
 tile(8,'#0c1215');for(let y=0;y<512;y+=3)for(let x=0;x<512;x+=4){let q=rnd()*220+35;rect(x,y,4,3,'rgb('+q*.77+','+q*.92+','+q+')')}
 tile(9,'#ccc9b3');rect(0,0,512,70,'#a32223');label('출 입 금 지',53,256,35,'white');label('방송국 폐쇄 공고',48,256,122,'#292f2e');for(let n=0;n<20;n++)rect(30,180+13*n,100+rnd()*350,6,'#606057');label('방 송 관 리 국',23,256,477,'#2e342f');
 tile(10,'#dedbc4');label('방송 편성표',49,256,60,'#1d2c31');for(let n=0;n<24;n++){rect(22,105+n*16,468,1,'#4c5450');rect(33,109+n*16,50+rnd()*100,6,'#5a635d');rect(208,109+n*16,75+rnd()*175,6,'#484441')}
 tile(11,'#171a19');rect(15,27,482,400,'#dcd5b8');rect(15,35,482,33,'#cf3a24');label('REC   ●   VHS',52,256,114,'#302d24');rect(48,175,416,211,'#252828');
 for(const x of [142,370])for(const [r,col] of [[79,'#77776e'],[59,'#ddd9c8'],[30,'#1d2120']]){c.beginPath();c.ellipse(x,280,r*.58,r,0,0,7);c.fillStyle=col;c.fill()}
 for(let n=0;n<4;n++){tile(12+n,'#1b3438');rect(0,0,512,26,'#ced0bd');rect(0,486,512,26,'#ced0bd');c.save();c.scale(1,2);label(['A  녹음실','B  편집실','C  주조정실','D  자료실'][n],90,256,107,'#eae5d4');label(['SOUND STUDIO','EDITING ROOM','MASTER CONTROL','ARCHIVES'][n],30,256,184,'#c7cbbe');c.restore()}
 tile(16,'#091718');for(let i=0;i<512;i+=7){rect(i,0,1,512,'#465259');rect(0,i,512,1,'#565d56')}
 tile(17,'#09100e');['#dad9ce','#c4b152','#42999c','#5b9646','#9b438e','#a4332b','#354292'].forEach((col,i)=>rect(i*73,0,74,390,col));label('NO SIGNAL',48,256,445,'#bbb');
 tile(18,'#221f1c');for(let i=0;i<512;i+=14){rect(i,0,6,512,'#111516');rect(0,i,512,2,'#161a1b')}
 tile(19,'#080e0e');for(let i=0;i<256;i++){rect(rnd()*512,rnd()*512,2+rnd()*4,20+rnd()*140,'rgba(156,169,177,.07)')}
 tile(20,'#24282b');for(let i=0;i<7;i++){rect(0,76*i,512,7,'#080909');for(let j=0;j<12;j++)rect(28+j*23,76*i+23,12,22,'#111112');rect(320,76*i+18,133,37,'#0a0d10');for(let j=0;j<4;j++)rect(331+j*30,76*i+25,15,19,rnd()<.5?'#9e482b':'#52bb95')}
 tile(21,'#2a1b18');rect(0,8,512,498,'#8f271b');label('⚠',216,256,160,'#eedfce');label('위 험',86,256,356,'white');label('HIGH VOLTAGE',30,256,458,'#ead6b9');
 tile(22,'#182221');c.save();c.scale(1,1.9);label('←  비상구',94,256,114,'#e7eed7');label('EMERGENCY EXIT',31,256,196,'#a3c1b3');c.restore();
 atlas=new T.CanvasTexture(cv);atlas.anisotropy=4;
}
const vert=`
attribute vec3 baked;
attribute vec3 stain;
attribute vec2 info;
varying vec3 w,n,lit,tint;
varying vec2 uv0,id;
void main(){
 w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);
 lit=baked;tint=stain;id=info;uv0=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const frag=`
uniform sampler2D atlas,depthTex,wet;
uniform mat4 lightVP;
uniform vec3 eye,look;
uniform float tick,torch,gammaV,pass,stress,floorWet;
uniform vec2 res;
varying vec3 w,n,lit,tint;
varying vec2 uv0,id;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 float k=floor(id.x+.5);
 vec2 delta=(gl_FragCoord.xy/res-.5);
 vec3 ray=w-eye;float d=length(ray);
 vec3 V=-ray/d;vec3 N=normalize(n);
 vec2 st=clamp(uv0,0.,1.)*.984+.008;
 vec2 u=(vec2(mod(k,6.),5.-floor(k/6.))+st)/6.;
 vec3 base=texture2D(atlas,u).rgb;
 if(k==8.)base*=.4+noise(floor(st*160.)+floor(tick*25.));
 float flick=1.-.042*sin(tick*29.)-step(.974,sin(tick*2.34))*step(.4,sin(tick*62.))*.66;
 vec3 illumination=vec3(.117,.162,.18)+lit*flick;
 float a=dot(-V,look);
 vec4 pp=lightVP*vec4(w,1.);
 vec3 sp=pp.xyz/pp.w*.5+.5;
 float beam=smoothstep(.83,.985,a)*(.55+.45*smoothstep(.966,.998,a));
 float visible=0.;
 if(a>.82 && torch>.0){
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 visible+=step(sp.z-.00038-.0007*(1.-abs(dot(N,V))),texture2D(depthTex,sp.xy+vec2(float(i),float(j))*.0013).r)/9.;}
 }
 float power=beam*torch*visible*(.22+.78*max(0.,dot(N,V)))*1.68/(1.+d*d*.04);
 vec3 color=base*tint*(illumination+vec3(.95,.974,.94)*power+vec3(id.y));
 if(k==5.)color+=base*vec3(.14,.17,.17);
 if(k==1. && floorWet>.5 && pass<.5){
 vec2 uv=gl_FragCoord.xy/res;
 float bump=texture2D(atlas,u+vec2(.001,0.)).x-base.x;
 vec2 p=vec2(uv.x,1.-uv.y)+vec2(sin(w.z*31.)*.001+bump*.022,bump*.077);
 vec3 refl=texture2D(wet,p).rgb;
 color+=refl*(.19+.58*pow(1.-abs(V.y),2.))*smoothstep(.03,.43,base.x);
 }
 float fog=1.-exp(-.0058*d*d);
 color=mix(color,vec3(.058,.114,.128)+lit*.19,fog*.91);
 if(pass<.5){
 color*=1.-.83*dot(delta,delta);
 color+=.036*(noise(gl_FragCoord.xy+floor(tick*30.))-.5);
 color+=vec3(.63,.015,.01)*stress*dot(delta,delta)*(.68+.32*sin(tick*11.));
 color*=gammaV;
 }
 gl_FragColor=vec4(color,1.);
}`;
function init3d(){
 renderer=new T.WebGLRenderer({canvas:$('playfield'),antialias:true,alpha:false,powerPreference:'high-performance'});
 scene=new T.Scene();scene.background=new T.Color(.048,.085,.09);
 camera=new T.PerspectiveCamera(70,1,.045,56);camera.rotation.order='YXZ';
 mirrorCam=camera.clone();lampCam=new T.PerspectiveCamera(80,1,.07,32);
 depthMaterial=new T.MeshDepthMaterial();
 shadow=new T.WebGLRenderTarget(768,768);shadow.depthTexture=new T.DepthTexture(768,768);
 reflection=new T.WebGLRenderTarget(480,270);
 bakeAtlas();
 uniforms={atlas:{value:atlas},tick:{value:0},eye:{value:camera.position},look:{value:v3()},torch:{value:1},gammaV:{value:1},stress:{value:0},res:{value:new T.Vector2()},depthTex:{value:shadow.depthTexture},wet:{value:reflection.texture},lightVP:{value:new T.Matrix4()},pass:{value:0},floorWet:{value:1}};
 worldMat=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag});
 resize();buildWorld();ghost=makeGhost();scene.add(ghost.root);
}
function resize(){
 if(!renderer)return;
 const ratio=Math.min(devicePixelRatio,[980,1630,2320][settings.quality]/Math.max(innerWidth,innerHeight));
 renderer.setSize(innerWidth*ratio,innerHeight*ratio,false);renderer.getDrawingBufferSize(uniforms.res.value);
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?82:70;camera.updateProjectionMatrix();
 reflection.setSize(Math.floor(innerWidth*ratio*.43),Math.floor(innerHeight*ratio*.43));
}
window.addEventListener('resize',resize);
function render(t,level,fear){
 const u=uniforms;u.tick.value=t;u.stress.value=fear;u.torch.value=level;u.gammaV.value=settings.gamma;
 camera.getWorldDirection(u.look.value);lampCam.position.copy(camera.position);lampCam.quaternion.copy(camera.quaternion);lampCam.updateMatrixWorld();
 u.lightVP.value.multiplyMatrices(lampCam.projectionMatrix,lampCam.matrixWorldInverse);
 if(level>0){scene.overrideMaterial=depthMaterial;renderer.setRenderTarget(shadow);renderer.render(scene,lampCam);scene.overrideMaterial=null}
 u.floorWet.value=settings.quality>0?1:0;
 if(settings.quality>0){
 mirrorCam.copy(camera);mirrorCam.position.y*=-1;mirrorCam.rotation.x*=-1;mirrorCam.rotation.z*=-1;mirrorCam.layers.disable(1);
 u.wet.value=null;u.pass.value=1;renderer.setRenderTarget(reflection);renderer.render(scene,mirrorCam);u.wet.value=reflection.texture;u.pass.value=0;
 }
 camera.layers.enable(1);renderer.setRenderTarget(null);renderer.render(scene,camera);
}
const cache={},chunks=new Map();
let batch=null;
function makeGeo(shape,a,b,c){
 const key=[shape,a,b,c].join('/');
 return cache[key]??=(shape=='box'?new T.BoxGeometry(1,1,1):shape=='plane'?new T.PlaneGeometry(1,1,a||1,b||1):shape=='round'?new T.SphereGeometry(1,a||14,b||12):new T.CylinderGeometry(a,b,1,c||12));
}
function add(g,tile,pos,size,angles=[0,0,0],em=0,col=[1,1,1],parent=null){
 const obj=new T.Mesh(g,worldMat);obj.position.set(...pos);obj.scale.set(...size);obj.rotation.set(...angles,'YXZ');obj.updateMatrix();
 const {position:p,normal:n,uv}=g.attributes;
 if(parent){obj.geometry=g.clone();parent.add(obj)}
 const B=parent?{l:[],c:[],id:[]}:batch;
 const a=v3(),normal=v3(),nm=new T.Matrix3().getNormalMatrix(obj.matrix),start=parent?0:B.p.length/3;
 for(let i=0;i<p.count;i++){
 a.fromBufferAttribute(p,i).applyMatrix4(obj.matrix);normal.fromBufferAttribute(n,i).applyNormalMatrix(nm);
 let r=0,h=0,b=0;
 if(!parent){
 B.p.push(a.x,a.y,a.z);B.n.push(normal.x,normal.y,normal.z);B.uv.push(uv.getX(i),uv.getY(i));
 for(let L of B.sources){
 const x=L.x-a.x,y=L.y-a.y,z=L.z-a.z,q=x*x+y*y+z*z;
 if(q>42)continue;
 let m=(.23+.77*Math.max(0,(x*normal.x+y*normal.y+z*normal.z)/Math.sqrt(q+.001)))*Math.max(0,1-q/42)/(1+q*.46);
 r+=L.c[0]*m;h+=L.c[1]*m;b+=L.c[2]*m;
 }
 }else{r=.08;h=.13;b=.15}
 B.l.push(r,h,b);B.id.push(tile,em);B.c.push(...col);
 }
 if(parent){attrs(obj.geometry,B);return obj}
 if(g.index)for(const i of g.index.array)B.idx.push(i+start);else for(let j=0;j<p.count;j++)B.idx.push(j+start);
}
function attrs(g,b){
 for(const [key,arr,d] of [['baked',b.l,3],['stain',b.c,3],['info',b.id,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,d));
}
function begin(x,z,floor=false){
 batch={p:[],n:[],uv:[],idx:[],c:[],id:[],l:[],floor,sources:lights.filter(a=>Math.hypot(a.x-x,a.z-z)<9)};
}
function end(){
 const b=batch,g=new T.BufferGeometry();if(!b.p.length)return;
 g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.idx);attrs(g,b);
 let m=new T.Mesh(g,worldMat);if(b.floor)m.layers.set(1);scene.add(m);
}
const box=(tile,x,y,z,w,h,d,ry=0,em=0,c)=>add(makeGeo('box'),tile,[x,y,z],[w,h,d],[0,ry,0],em,c);
const flat=(tile,x,y,z,w,h,ry=0,em=0,c,rx=0,rz=0,s=1)=>add(makeGeo('plane',s,s),tile,[x,y,z],[w,h,1],[rx,ry,rz],em,c);
function wire(points,r=.018,tile=3,col=[.27,.27,.27]){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v3(...p))),14,r,5,false);add(g,tile,[0,0,0],[1,1,1],[0,0,0],0,col);
}
function glow(x,y,z,r,col){
 if(!cache.halo){let c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffffaa');g.addColorStop(.27,'#ffffff44');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);cache.halo=new T.CanvasTexture(c)}
 let o=new T.Sprite(new T.SpriteMaterial({map:cache.halo,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.52}));
 o.position.set(x,y,z);o.scale.set(r,r,1);o.layers.set(1);scene.add(o);flares.push(o);return o;
}
