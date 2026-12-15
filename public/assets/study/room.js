import {bostonWindow} from './boston.js'
import {batchStaticBoxes} from './batch.js'
import {piano} from './piano.js?v=studio3'
import {details} from './details.js?v=studio3'
import {optics} from './optics.js?v=steady2'
import {reading} from './reading.js?v=gallery4'
import * as T from './three.module.min.js'
import {desk} from './desk.js?v=coffee4'
const canvas=document.querySelector('#world'),tip=document.querySelector('#tip')
const renderer=new T.WebGLRenderer({canvas,antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.025,45)
const live=new T.Scene()
const {draw,invalidate}=optics(T,renderer,camera,scene,live)
function resize(){
 invalidate()
 const mobile=matchMedia('(pointer:coarse)').matches
 const pixelBudget=mobile?1550000:3100000
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(pixelBudget/(innerWidth*innerHeight)),mobile?2:1.65))
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.8?79:camera.aspect>1.6?54:62;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize)
let seed=627
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return map
}
const loading=new T.LoadingManager()
// LoadingManager also completes when an image fails. Keep the poster until the first textured draw.
loading.onLoad=()=>requestAnimationFrame(tick)
const loader=new T.TextureLoader(loading)
function asset(file){
 const map=loader.load(new URL(file, import.meta.url).href);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return map
}
const grain=asset('materials.webp'),rug=grain.clone(),spines=asset('spines.webp')
grain.repeat.y=.48;grain.offset.y=.51;rug.repeat.y=.497
const wood=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.002,roughness:.42,color:0xd8c9bd}),brass=new T.MeshStandardMaterial({color:0xd6a559,metalness:.52,roughness:.29})
const upright=wood.clone();upright.map=grain.clone();upright.map.rotation=Math.PI/2;upright.map.center.set(.5,.5);upright.map.offset.y=.26;upright.bumpMap=upright.map
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const studio=texture(512,256,(c,w,h)=>{
 c.fillStyle='#211513';c.fillRect(0,0,w,h)
 for(let i=0;i<4;i++){c.fillStyle='#b1cef5';c.fillRect(18+i*32,55,28,78)}
 c.fillStyle='#ffd297';c.fillRect(300,40,90,26);c.fillRect(444,95,12,62)
})
studio.mapping=T.EquirectangularReflectionMapping
scene.environment=studio
const cube=new T.BoxGeometry(),mats=new Map()
function box(x,y,z,w,h,d,m,parent=scene){
 if(!m?.isMaterial&&!Array.isArray(m)){if(!mats.has(m))mats.set(m,new T.MeshStandardMaterial({color:m}));m=mats.get(m)}
 const b=new T.Mesh(cube,m===wood&&h>w?upright:m);b.receiveShadow=true;b.castShadow=!m.isMeshBasicMaterial;b.position.set(x,y,z);b.scale.set(w,h,d);parent.add(b);return b
}
function hit(b,k){b.userData.key=k;return b}
function light(x,y,z,p,color,r){const l=new T.PointLight(color,p,r,1.7);l.position.set(x,y,z);scene.add(l);return l}
const ambient=new T.HemisphereLight(0xeeeaff,0xad7760,.32)
scene.add(ambient)
function beam(x,y,z,tx,ty,tz,p,angle,color){
 const l=new T.SpotLight(color,p,10,angle,.86,1.8)
 l.position.set(x,y,z);l.target.position.set(tx,ty,tz);scene.add(l,l.target)
 l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0002;l.shadow.normalBias=.004;l.shadow.camera.near=.1
 return l
}
const deskLight=beam(-.821,1.01,-.03,-.69,.67,.14,2.2,1.26,0xffda99)
const ceiling=beam(1.48,3.58,1.55,0,0,0,17,1.12,0xffdfb5)
light(-.821,1.14,-.03,.38,0xffbd65,2)
const windowLight=light(-2,2,-2,3.2,0x80aeff,5)
light(.8,1,-.14,.28,0xffbf72,1.55)
const brick=asset('brick.webp')
brick.wrapS=brick.wrapT=T.RepeatWrapping
brick.repeat.set(1.6,1.55)
const dark=0x2b1914,wall=new T.MeshStandardMaterial({map:brick,bumpMap:brick,bumpScale:.009,roughness:.94})
for(let x=-3.6;x<=3.6;x+=1.2)box(x,3.68,.75,.14,.16,7.5,wood)
box(0,-.065,.75,8,.12,7.5,dark)
for(let i=0;i<29;i++){
 const board=wood.clone()
 board.map=grain.clone();board.map.repeat.set(1.85,.069)
 board.map.wrapS=T.MirroredRepeatWrapping
 board.map.offset.set(rand(),.52+rand()*.39)
 board.bumpMap=board.map
 board.color.multiplyScalar(.72+rand()*.32)
 box(0,0,-2.87+i*.26,8,.012,.257,board)
}
box(0,3.8,.75,8,.1,7.5,0x362825)
for(let i=0;i<4;i++){
 const g=new T.Group();scene.add(g);g.rotation.y=i*Math.PI/2;g.position.set(i===1?-4:i===3?4:0,0,i===0?-3:i===2?4.5:.75)
 box(0,1.9,-.055,8,3.8,.1,wall,g)
 for(const y of [.09,.83,3.55,3.68])box(0,y,.035,8,.12,.13,wood,g)
 box(0,.42,0,8,.8,.055,dark,g)
 for(let j=-4;j<=4;j+=.66)box(j,.43,.04,.05,.69,.06,wood,g)
}
const weather=bostonWindow({T,scene,asset,box,invalidate,ambient,windowLight,deskLight,ceiling})
for(let x of [-3.85,-2.75,-1.65,-.55])box(x,2.55,-2.84,.052,1.85,.105,dark)
for(let y of [1.65,3.45])box(-2.2,y,-2.83,3.4,.065,.12,dark)
box(-2.2,1.61,-2.84,3.46,.08,.27,wood)
// Recessed print, with a brass picture light above the mat.
const art=asset('jazz-print.webp')
box(.28,2.5,-2.95,1.22,1.74,.09,dark)
box(.28,2.5,-2.9,1.16,1.68,.012,0xe5d5ba)
box(.28,2.5,-2.89,1.02,1.53,.01,new T.MeshStandardMaterial({map:art,emissiveMap:art,emissive:0x696055}))
box(.28,3.45,-2.82,.035,.034,.36,brass)
box(.28,3.45,-2.64,.64,.045,.06,brass)
box(.28,3.423,-2.64,.59,.01,.04,new T.MeshBasicMaterial({color:0xffdd99}))
light(.28,3.25,-2.33,1.6,0xffd599,2.6)
const carpet=new T.Mesh(new T.PlaneGeometry(4.38,3.28),new T.MeshStandardMaterial({map:rug,roughness:1,color:0xc8b9ac}));carpet.receiveShadow=true;carpet.rotation.x=-Math.PI/2;carpet.position.y=.013;scene.add(carpet)
const shelf=hit(new T.Group(),'library');scene.add(shelf)
box(2.52,1.76,-2.94,2.78,3.52,.1,0x190f0b,shelf)
for(let x of [1.16,2.53,3.9])box(x,1.76,-2.68,.085,3.52,.55,wood,shelf)
const edges=[0,40,75,112,147,182,216,250,281,317,352,386,422,456,494,528,562,597,633,669,704,743,777,813,850]
const paper=new T.MeshStandardMaterial({color:0xad8960,roughness:1})
const bindingSide=new T.MeshStandardMaterial({color:0x492b1c})
// Bake the atlas coordinates into the geometry so the whole collection
// needs just three draw calls (spines, paper, and covers).
const bookFaces=[bindingSide,paper,new T.MeshStandardMaterial({map:spines,roughness:.66,bumpMap:spines,bumpScale:.0006})]
const bookIndices=bookFaces.map(()=>[])
const vertices=[],normals=[],uvs=[]
function addBook(x,y,z,width,height,edition){
 const base=vertices.length/3
 const shape=cube.clone().scale(width,height,.32).rotateY((rand()-.5)*.07).translate(x,y,z)
 const uv=shape.attributes.uv
 for(let i=16;i<20;i++){
  uv.setX(i,(edges[edition]+1+uv.getX(i)*(edges[edition+1]-edges[edition]-2))/850)
 }
 vertices.push(...shape.attributes.position.array)
 normals.push(...shape.attributes.normal.array)
 uvs.push(...uv.array)
 for(const {start,count,materialIndex} of shape.groups){
  const indices=bookIndices[[0,0,1,1,2,0][materialIndex]]
  for(let i=start;i<start+count;i++)indices.push(base+shape.index.getX(i))
 }
}
const liner=new T.MeshBasicMaterial({color:0xffdd99})
const folioEdges=new T.MeshStandardMaterial({map:texture(64,128,(c,w,h)=>{
 for(let j=0;j<h;j++){
  c.fillStyle=['#f2e4ca','#ddc9ac','#ac9779','#e9d9c0'][j*13%4]
  c.fillRect(0,j,w,1)
 }
})})
const manuscript=new T.MeshStandardMaterial({map:texture(384,512,(c,w,h)=>{
 c.fillStyle='#f9ecd4';c.fillRect(0,0,w,h)
 c.fillStyle='#181717';c.font='bold 20px Arial';c.fillText('NIGHT STUDY',30,44)
 for(let y=84;y<480;y+=61){
  for(let i=0;i<5;i++)c.fillRect(30,y+5*i,324,1)
  for(let j=0;j<18;j++){
   const x=39+j*18,dy=y+2.5*((j*3+y)%9)
   c.beginPath();c.ellipse(x,dy,4,2.7,-.34,0,Math.PI*2);c.fill()
   c.fillRect(x+3,dy-16,1.2,16)
  }
 }
})})
function scores(x,y){
 const sheet=box(x+.23,y+.203,-2.56,.30,.406,.018,manuscript,shelf)
 sheet.rotation.x=-.26
 for(let j=0;j<5;j++){
  const pile=new T.Group();shelf.add(pile)
  pile.position.set(x+.81+rand()*.054,y+.032+j*.065,-2.59)
  pile.rotation.y=(rand()-.5)*.23
  box(0,0,0,.485,.056,.34,folioEdges,pile)
  box(0,.03,0,.495,.007,.35,[0x383636,0xa94b2d,0xf3deba][j%3],pile)
 }
}
for(let i=0;i<=6;i++){
 const y=.28+i*.53
 box(2.53,y,-2.68,2.84,.059,.61,wood,shelf)
 box(2.53,y-.025,-2.37,2.82,.009,.013,brass,shelf)
 if(i===6)break
 for(let a of [1.22,2.59]){
  if((a<2&&i===4)||(a>2&&(i===1||i===3))){scores(a,y+.03);continue}
  const start=Math.floor(rand()*24)
  for(let x=a,j=0;x<a+1.20;j++){
   const w=.057+rand()*.054,h=.32+rand()*.122,z=-2.625+rand()*.055
   addBook(x+w/2,y+.03+h/2,z,w-.002,h,(start+j*7)%24)
   x+=w
  }
 }
 if(i%2===1)box(2.53,y+.494,-2.42,2.67,.009,.018,liner,shelf)
}
const collection=new T.BufferGeometry()
collection.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
collection.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
collection.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
collection.setIndex(bookIndices.flat())
let offset=0
bookIndices.forEach((indices,i)=>{collection.addGroup(offset,indices.length,i);offset+=indices.length})
const volumes=new T.Mesh(collection,bookFaces)
volumes.castShadow=volumes.receiveShadow=true
shelf.add(volumes)
light(2.44,2.86,-1.88,2.1,0xffbc66,3.6)
light(2.72,1.09,-1.96,.68,0xffb563,2.4)

const spill=texture(256,256,(c,w,h)=>{
 const g=c.createRadialGradient(128,0,1,128,0,250)
 g.addColorStop(0,'#ffdb87cc');g.addColorStop(.3,'#ffcc7666');g.addColorStop(1,'#fcba5a00')
 c.fillStyle=g;c.beginPath();c.moveTo(85,0);c.lineTo(171,0);c.lineTo(255,256);c.lineTo(0,256);c.fill()
 c.globalCompositeOperation='destination-in'
 const fade=c.createLinearGradient(0,0,256,0)
 ;[0,.06,.8,1,.8,.06,0].forEach((v,i)=>fade.addColorStop(i/6,'rgba(0,0,0,'+v+')'))
 c.fillStyle=fade;c.fillRect(0,0,w,h)
})
const photos=[],deferredPhotos=[]
const galleryLoading=new T.LoadingManager(invalidate)
const galleryLoader=new T.TextureLoader(galleryLoading)
function loadPhoto({n,mesh},photoLoader){
 const map=photoLoader.load('/assets/homepage/gallery/'+String(n).padStart(2,'0')+'-grid.jpg',()=>{
  const r=map.image.width/map.image.height
  map.repeat.set(Math.min(1,1.33/r),Math.min(1,r/1.33))
  map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2)
 })
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 mesh.material.map=map
 mesh.material.needsUpdate=true
}
function frame(n,x,y,z,angle,w){
 const g=hit(new T.Group(),'gallery');scene.add(g);g.userData.photo=n-1;g.position.set(x,y,z);g.rotation.y=angle
 box(0,w*.375+.27,.14,w*.47,.034,.066,brass,g)
 box(0,w*.375+.25,.14,w*.43,.009,.051,liner,g)
 const wash=new T.Mesh(new T.PlaneGeometry(w*1.45,w),new T.MeshBasicMaterial({map:spill,transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending}))
 wash.position.set(0,.25-w*.125,-.047);wash.raycast=()=>{};g.add(wash)
 box(0,0,0,w+.24,w*.75+.24,.08,dark,g);box(0,0,.042,w+.175,w*.75+.175,.01,brass,g);box(0,0,.05,w+.15,w*.75+.15,.012,0xffefd9,g)
 photos.push({n,mesh:box(0,0,.061,w,w*.75,.012,new T.MeshBasicMaterial(),g)})
}
;[16,17,18,9].forEach((n,i)=>frame(n,3.93,2,-1.48+1.63*i,-Math.PI/2,1.24))
;[3,6,7].forEach((n,i)=>frame(n,-3.93,2.09,-1.5+2.18*i,Math.PI/2,1.54))
;[4,8,14].forEach((n,i)=>frame(n,-2.38+2.38*i,2.08,4.42,Math.PI,1.86))
light(3.18,2.94,-.5,3,0xffcd88,4);light(-2.7,2.58,2.66,3,0xffcd88,4)
details({T,scene,box,wood,brass,texture,hit})
piano({T,scene,box,wood,brass,texture,hit})
reading({T,scene,box,wood,brass,texture,light})
light(2.9,2.65,2.52,2.6,0xffdbac,3.6)
const animateDesk=desk({T,scene,box,wood,hit})
let yaw,pitch,goal,drag,keys=new Set(),last=0
const clamp=T.MathUtils.clamp,ray=new T.Raycaster(),pos=camera.position
window.resetRoom=()=>{pos.set(-1.52,1.72,3.62);yaw=-.258;pitch=-.135;goal=null;keys.clear();tip.hidden=true}
resetRoom()
function move(dx,dz){
 const blocked=(x,z)=>Math.abs(x)<1.33&&z>-.66&&z<.7 ||
   Math.hypot(x+.44,z-.9)<.51 || x<-1.9&&z<-1.54 ||
   Math.hypot(x-2.35,z-3.58)<.77 || Math.hypot(x-1.55,z-3.34)<.44 ||
   Math.hypot(x-1.19,z-3.89)<.35 || Math.hypot(x-3.45,z-3.8)<.45 ||
   x<.5&&z<-1.88 || Math.hypot(x+.81,z+1.63)<.41
 const x=clamp(pos.x+dx,-3.61,3.61),z=clamp(pos.z+dz,-2.11,4.1)
 if(!blocked(x,pos.z))pos.x=x
 if(!blocked(pos.x,z))pos.z=z
}
// Only test mesh bounds until a pointer is actually near a visible object.
ray.layers.enable(1)
scene.updateMatrixWorld(true)
camera.rotation.set(pitch,yaw,0,'YXZ')
camera.updateMatrixWorld()
const initialView=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
for(const photo of photos){
 if(initialView.intersectsBox(new T.Box3().setFromObject(photo.mesh)))loadPhoto(photo,loader)
 else deferredPhotos.push(photo)
}
const targets=[]
scene.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh&&o.parent.userData.key!=='jazz')return
 const bounds=new T.Box3().setFromObject(o)
 targets.push({o,bounds})
})
batchStaticBoxes(T,scene,cube)
// Keep each animated object's local axes, including the globe's tilt.
// Only these six objects need a traversal when the view is still.
const animated=[]
scene.traverse(o=>{if(o.layers.mask===2)animated.push(o)})
for(const o of animated){
 const anchor=new T.Group()
 anchor.matrixAutoUpdate=false
 anchor.matrix.copy(o.parent.matrixWorld)
 for(let p=o.parent;p;p=p.parent){
  if(p.userData.key){anchor.userData.key=p.userData.key;break}
 }
 live.add(anchor)
 anchor.add(o)
}
scene.updateMatrixWorld(true)
scene.matrixWorldAutoUpdate=false
const probe=new T.Vector3(),hits=[]
function pick(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 hits.length=0
 for(const {o,bounds} of targets){
  if(ray.ray.intersectBox(bounds,probe))o.raycast(ray,hits)
 }
 let h
 for(const test of hits)if(!h||test.distance<h.distance)h=test
 if(!h)return {}
 let b=h.object;while(b&&!b.userData.key)b=b.parent
 return {k:b?.userData.key,p:h.point,photo:b?.userData.photo}
}
const names={coffee:'Grab coffee',library:'Library',gallery:'Photo gallery',cv:'CV',about:'About',jazz:'Music',globe:'Scatter stars'}
canvas.onpointerdown=e=>{hover=null;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch};tip.hidden=true;goal=null}
canvas.onpointermove=e=>{
 if(drag){
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<=4)return
 drag.moved=true
 yaw=drag.yaw+dx*.0045;pitch=clamp(drag.pitch+dy*.0045,-1.27,.96);canvas.style.cursor='grabbing';return
 }
 hover=e
}
let hover
function showHint(e){
 const {k}=pick(e);canvas.style.cursor=k?'pointer':'grab';tip.hidden=!k
 if(k){tip.textContent=names[k];tip.style.left=clamp(e.clientX,84,innerWidth-84)+'px';tip.style.top=Math.max(58,e.clientY)+'px'}
}
canvas.onpointerleave=()=>{hover=null;tip.hidden=true}
canvas.onpointercancel=()=>drag=null
canvas.onpointerup=e=>{
 const click=drag&&!drag.moved;drag=null;canvas.style.cursor='grab';if(!click)return
 const {k,p,photo}=pick(e)
 if(k==='globe')animateDesk.scatter()
 else if(k==='jazz'){e.stopPropagation();window.studySound.toggle()}
 else if(k)showStudyContent(k,()=>{},photo)
 else if(p)goal=p
}
canvas.onwheel=e=>{goal=null;const a=clamp(e.deltaY*.003,-.45,.45);move(Math.sin(yaw)*a,Math.cos(yaw)*a);tip.hidden=true}
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;keys.add(e.key.toLowerCase());goal=null;tip.hidden=true})
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>keys.clear())
const lastPos=pos.clone()
let lastYaw=yaw,lastPitch=pitch,lastMotion=-Infinity,firstFrame=true
function tick(ms){
 requestAnimationFrame(tick)

 if(document.hidden||(!firstFrame&&document.getElementById('study-view'))){keys.clear();goal=null;return}
 if(hover){showHint(hover);hover=null}
 const changed=yaw!==lastYaw||pitch!==lastPitch||!pos.equals(lastPos)
 const fps=changed||goal||keys.size?60:20
 if(!firstFrame&&ms-last<1000/fps-1)return
 const dt=Math.min(.055,(ms-last)/1000);last=ms
 let f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),r=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
 if(goal){
 let dx=goal.x-pos.x,dz=goal.z-pos.z,len=Math.hypot(dx,dz),s=Math.min(1,dt*2.65/len)
 const x=pos.x,z=pos.z;if(len>.06)move(dx*s,dz*s)
 if(Math.abs(pos.x-x)+Math.abs(pos.z-z)<.0001)goal=null
 }else move((r*Math.cos(yaw)-f*Math.sin(yaw))*dt*2.2,(-f*Math.cos(yaw)-r*Math.sin(yaw))*dt*2.2)
 camera.rotation.set(pitch,yaw,0,'YXZ')
 weather(ms/1000)
 const moved=changed||!pos.equals(lastPos)
 if(moved){
  lastMotion=ms;lastPos.copy(pos);lastYaw=yaw;lastPitch=pitch
 }
 animateDesk(ms/1000)
 draw(moved,ms-lastMotion<145)
 if(firstFrame){
  firstFrame=false
  canvas.classList.add('ready')
  for(const photo of deferredPhotos)loadPhoto(photo,galleryLoader)
 }
}
