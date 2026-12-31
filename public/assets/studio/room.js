// The office and gallery can request the same print while it is still decoding.
const loadStudyPrint=(()=>{
 const paths=Object.fromEntries(Object.entries(window.TEXTURES).filter(([id])=>/^p\d+$/.test(id)))
 const pending=new Map()
 return function(n,src){
  if(!pending.has(n)){
   const image=new Image()
   const task=(async()=>{
    image.src=src||paths['p'+n]
    await image.decode()
    return image
   })()
   pending.set(n,task)
   task.catch(()=>pending.delete(n))
  }
  return pending.get(n)
 }
})()

// Architectural units are metres. Reuse one texture atlas for the details of the far wall.
async function createStudy(canvas){
 window.officeEntry?.advance(24)
 const T=THREE, renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(39,1,.018,40)
 const images={},loader=new T.TextureLoader(),textures=Object.entries(TEXTURES).filter(([id])=>!/^p\d+$/.test(id))
 let loaded=0
 window.officeEntry?.advance(26)
 await Promise.all(textures.map(async([k,src])=>{
  const tex=await loader.loadAsync(src)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  images[k]=tex
  window.officeEntry?.advance(26+Math.round(48*++loaded/textures.length))
 }))
 window.TEXTURES=null
 // Let the entry meter paint between the heavy room assembly steps.
 if(window.officeEntry&&!document.hidden)await new Promise(requestAnimationFrame)
 const texture=(w,h,paint)=>{
  const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h)
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;return map
 }
 const cube=new T.BoxGeometry(),palette=new Map(),mapMat=(map,color=0xffffff)=>new T.MeshBasicMaterial({map,color})
 function item(geo,m,x,y,z,p=scene){
  if(typeof m==='number'){if(!palette.has(m))palette.set(m,new T.MeshStandardMaterial({color:m,roughness:.65}));m=palette.get(m)}
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o
 }
 function box(x,y,z,w,h,d,m,p){
  const obj=item(cube,m,x,y,z,p);obj.scale.set(w,h,d);return obj
 }
 function hit(obj,key,photo){obj.userData.key=key;if(photo!=null)obj.userData.photo=photo;return obj}
 function light(x,y,z,power,color,range){
  const l=new T.PointLight(color,power,range,2);l.position.set(x,y,z);scene.add(l);return l
 }
 const env=texture(256,128,(c)=>{
  c.fillStyle='#37281f';c.fillRect(0,0,256,128);c.fillStyle='#1b1412';c.fillRect(0,74,256,54)
  c.fillStyle='#8792b4';c.fillRect(99,39,71,26);c.fillStyle='#ffe2bd';c.fillRect(177,40,17,27)
  c.fillStyle='#d3ac8d';c.fillRect(53,32,6,30)
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 const warm=new T.HemisphereLight(0xffe8ce,0xd39777,1.3)
 const key=new T.DirectionalLight(0xffe1b4,1.58);key.position.set(-3,6,2);scene.add(warm,key)
 light(-.464,1.096,-.055,.285,0xffb65d,1.28)
 const windowLight=light(-1.3,2.14,-2.97,2.45,0x779dff,4.1)
 const refreshWindow=window.bostonLight?.connect(warm,key,windowLight)||(()=>{})
 const walnut=images.grain.clone();walnut.repeat.set(1,.48);walnut.offset.y=.514
 const wood=new T.MeshStandardMaterial({map:walnut,roughness:.47,color:0xbea6a0})
 const oak=wood.clone();oak.color.set(0x957c70)
 const brass=new T.MeshStandardMaterial({color:0xd49b5e,metalness:.48,roughness:.34})
 const mat=images.grain.clone();mat.repeat.set(1,.493)
 const rug=box(0,.007,.28,3.8,.014,2.97,mapMat(mat,0x966f61))
 const floorTex=walnut.clone();floorTex.wrapS=T.RepeatWrapping;floorTex.repeat.set(3,.48)
 const floors=mapMat(floorTex,0x846a59)
 box(0,-.06,.5,6.6,.1,8.1,0x251912)
 for(let i=0;i<42;i++){
  const origin=-3.48+.194*i
  const plank=box(0,-.014,origin,6.55,.028,.192,floors);plank.geometry=cube.clone()
  const uv=plank.geometry.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)+Math.sin(i*11),uv.getY(j)*.22+.77*Math.abs(Math.cos(9*i)))
 }
 const wallTex=images.brick.clone();wallTex.wrapS=wallTex.wrapT=T.RepeatWrapping;wallTex.repeat.set(2.42,1.85)
 const wall=new T.MeshStandardMaterial({map:wallTex,color:0x896d5e})
 const shape=(x,y,z,angle=0)=>{
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;scene.add(g);return g
 }
 const back=-3.54,wx=6.5/1774,hy=2.53/875,X=n=>(n-887)*wx,Y=n=>(875-n)*hy
 const atlas=mapMat(images.wall,0xf6eee7)
 function panel(x1,y1,x2,y2,z,depth,m=oak,key,photo){
  const w=(x2-x1)*wx,h=(y2-y1)*hy,x=X((x1+x2)/2),y=Y((y1+y2)/2)
  const group=shape(x,y,back+z)
  if(depth)box(0,0,-depth/2,w,h,depth,m,group)
  const plane=new T.PlaneGeometry(w,h),uv=plane.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x1+(x2-x1)*uv.getX(i))/1774,1-(y2-(y2-y1)*uv.getY(i))/887)
  item(plane,atlas,0,0,.001,group)
  if(key)hit(group,key,photo)
  return group
 }
 // The architecture is built out in depth so window trim, shelves and keys occlude correctly.
 box(0,1.4,back-.06,6.6,2.8,.12,wall)
 panel(0,0,225,531,.13,.125,0x493425)
 if(window.bostonLight){
  box(X(554),Y(288),back+.014,665*wx,415*hy,.021,0x171619)
  item(new T.PlaneGeometry(650*wx,386*hy),window.bostonLight.material,X(546),Y(295),back+.026)
 }else{
  const view=panel(222,82,887,446,.025,.02)
  view.scale.y=1.14;view.position.setY(Y(288))
 }
 for(const x of [350,609,744,864])box(X(x+7),Y(288),back+.056,.046,1.185,.077,0x100f10)
 for(const y of [102,304,488])box(X(547),Y(y),back+.05,2.36,.036,.067,0x151619)
 box(X(551),Y(498),back+.096,2.43,.048,.19,oak)
 // A framed print from the original study, with a shallow reveal and a picture light.
 const artwork=shape(X(1046),Y(299),back+.048)
 const paperWidth=.622,paperHeight=paperWidth*images.jazz.image.height/images.jazz.image.width
 const frameW=paperWidth+.148,frameH=paperHeight+.148
 const rim=new T.MeshStandardMaterial({color:0x281814,roughness:.36})
 box(0,0,0,frameW,frameH,.078,rim,artwork)
 box(0,0,.041,frameW-.034,frameH-.034,.006,0x785031,artwork)
 box(0,0,.045,frameW-.046,frameH-.046,.006,new T.MeshBasicMaterial({color:0xd4b897}),artwork)
 const pigment=new T.MeshBasicMaterial({map:images.jazz,vertexColors:true})
 const print=new T.PlaneGeometry(paperWidth,paperHeight)
 print.setAttribute('color',new T.Float32BufferAttribute([1,.88,.72,1,.85,.7,.68,.53,.43,.62,.48,.38],3))
 item(print,pigment,0,0,.049,artwork)
 for(const s of [-1,1]){
  box(s*(frameW-.013)/2,0,.04,.013,frameH,.033,rim,artwork)
  box(0,s*(frameH-.013)/2,.04,frameW,.013,.033,rim,artwork)
 }
 box(0,.594,.04,.018,.017,.163,brass,artwork)
 box(0,.592,.12,.356,.024,.044,brass,artwork)
 box(0,.578,.12,.331,.005,.032,new T.MeshBasicMaterial({color:0xffeabc}),artwork)
 const spill=texture(128,128,c=>{
  const gradient=c.createRadialGradient(64,18,0,64,18,64)
  gradient.addColorStop(0,'#ffb55277');gradient.addColorStop(.22,'#ffaf4226');gradient.addColorStop(1,'#ffb94c00')
  c.fillStyle=gradient;c.fillRect(0,0,128,128)
 })
 const halo=item(new T.PlaneGeometry(1.18,1.26),new T.MeshBasicMaterial({map:spill,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,.024,-.044,artwork)
 halo.raycast=()=>{}
 // Resize only the width of the case. Keep its atlas crops and relief aligned.
 const bookcase=hit(shape(0,0,0),'library')
 bookcase.scale.x=(3.205-2.12)/(X(1580)-X(1214))
 bookcase.position.x=2.12-X(1214)*bookcase.scale.x
 bookcase.add(panel(1219,82,1573,873,.211,.21),panel(1214,622,1580,871,.456,.249))
 for (const [a,b] of [[94,222],[224,347],[350,481],[483,620]]){
  const xcuts=[1228,1300,1357,1410,1471,1558]
  for(let i=0;i<5;i++){
   const d=.315+.02*Math.sin(a+i*38)
   bookcase.add(panel(xcuts[i],a,xcuts[i+1],b,d,d-.21))
  }
  box(X(1394),Y(b),back+.31,1.29,.027,.24,oak,bookcase)
 }
 for (const x of [1220,1566])box(X(x),Y(350),back+.22,.037,1.57,.44,oak,bookcase)
 box(X(1392),Y(87),back+.22,1.32,.044,.44,oak,bookcase)
 const door=window.galleryEntrance?.({T,scene,back,texture,wood,brass,images,hit})
 panel(26,625,569,874,.499,.49,oak,'music')
 box(X(298),Y(621),back+.249,2.0,.032,.512,oak)
 for(const [x1,x2] of [[62,141],[369,437]])panel(x1,504,x2,615,.413,.24,0x171518,'music')
 panel(168,579,356,613,.468,.394,oak,'music')
 const lp=hit(item(new T.CylinderGeometry(.194,.194,.015,64),0x101010,X(254),Y(577)+.012,back+.256),'music')
 item(new T.CylinderGeometry(.064,.064,.004,48),0xc18842,lp.position.x,lp.position.y+.009,lp.position.z)
 box(X(334),Y(566),back+.21,.009,.009,.215,brass).rotation.y=-.26
 box(X(259),Y(524),back+.07,.64,.29,.01,new T.MeshStandardMaterial({color:0x73604a,opacity:.23,transparent:true,depthWrite:false}))
 // Raised white keys with a second rank of black keys on the digital piano.
 const black=0x100f10
 panel(594,639,1169,679,.429,.412,black,'music')
 panel(601,590,1159,613,.233,.222,black,'music')
 for(const x of [605,1154]){
  box(X(x),Y(776),back+.242,.084,.574,.389,black)
  hit(box(X(x),Y(619),back+.247,.077,.132,.39,black),'music')
 }
 for(let i=0;i<52;i++){
  const x=X(623)+i*.037
  hit(box(x,Y(623),back+.33,.036,.039,.19,0xf3ebdb),'music')
  if(i!==51&&![1,4].includes(i%7))hit(box(x+.0185,Y(614),back+.29,.021,.033,.121,black),'music')
 }
 panel(759,504,960,595,.14,.036,black,'music')
 const bench=box(0,.473,back+.815,.88,.086,.351,0x221d1c)
 for(const side of [-1,1])for(const dir of [-1,1])box(.382*side,.222,back+.815+.11*dir,.043,.46,.043,black)
 // Continue the dado and mouldings around the room. Only the east wall has photographs.
 for(const [x,z,angle,span] of [[3.26,.48,-Math.PI/2,8.08],[-3.26,.48,Math.PI/2,8.08],[0,4.5,Math.PI,6.62]]){
  const g=shape(x,0,z,angle)
  box(0,1.4,-.052,span,2.8,.1,wall,g)
  box(0,.315,.016,span,.63,.042,oak,g)
  for(const h of [.07,.64,2.55])box(0,h,.06,span,.084,.108,wood,g)
  for(let x=-span/2;x<span/2;x+=.48)box(x,.31,.048,.03,.58,.034,wood,g)
 }
 // A pair of square walnut frames. Gallery indices start at zero.
 const mounts=new Map()
 for(const [n,y] of [[8,1.93],[18,1.27]]){
  const photo=hit(shape(3.22,y,-1.35,-Math.PI/2),'gallery',n-1)
  box(0,0,0,.586,.586,.055,rim,photo)
  box(0,0,.029,.553,.553,.006,new T.MeshBasicMaterial({color:0xe6cfb3}),photo)
  for(const sign of [-1,1]){
   box(sign*.285,0,.034,.018,.586,.022,rim,photo)
   box(0,sign*.285,.034,.554,.018,.022,rim,photo)
  }
  const mount=mapMat(null,0x927963)
  item(new T.PlaneGeometry(.42,.42),mount,0,.004,.033,photo)
  mounts.set(n,mount)
 }
 function loadPrints(request){
  for(const [n,mount] of mounts){
   loadStudyPrint(n,n===18?'/assets/homepage/gallery/18-grid.jpg':undefined).then(image=>{
    const map=new T.Texture(image)
    const ratio=image.width/image.height
    map.repeat.set(Math.min(1,1/ratio),Math.min(1,ratio))
    map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
    map.needsUpdate=true
    mount.color.set(0xdec6b2);mount.map=map;mount.needsUpdate=true
    request()
   },()=>{/* Keep this frame mounted and clickable if its preview is unavailable. */})
  }
 }
 box(0,2.79,.49,6.61,.083,8.16,0x281d18)
 for(let i=-3;i<=3;i++)box(i,2.677,.5,.16,.164,8.1,oak)
 box(0,2.642,back+.088,6.54,.224,.22,oak)
 window.officeEntry?.advance(82)
 if(window.officeEntry&&!document.hidden)await new Promise(requestAnimationFrame)
 reading({T,scene,box,wood,brass,texture,light})
 furnish({T,scene,box,wood,hit,images})
 window.officeEntry?.advance(87)
 const tilt=.108
 scene.getObjectByName('Writing desk').rotation.y=tilt
 const props=makeProps(T,scene,images.earth)
 props.globe.scale.setScalar(.89)
 for(const [obj,x,z,rot] of [[props.globe,.805,-.18,-.28],[props.coffee,.357,.009,-.22],[props.clock,-.826,-.234,.35]]){
  obj.position.set(x,.741,z).applyAxisAngle(new T.Vector3(0,1,0),tilt);obj.rotation.y=rot+tilt;scene.add(obj)
 }
 // Fixed contact shadows keep motion cheap. Soft falloff helps ground each object.
 const ao=texture(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#110600da');g.addColorStop(.5,'#0b0300a1');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const sh=mapMat(ao);sh.transparent=true;sh.depthWrite=false
 for(const [x,z,w,d] of [[0,back+.62,3,1.54],[-2,back+.29,3.48,1.3],[2.65,back+.38,1.6,1.2],[2.13,3.61,2.45,1.7],[0,.84,1.53,.97]]){
  const o=item(new T.PlaneGeometry(w,d),sh,x,.019,z);o.rotation.x=-Math.PI/2;o.raycast=()=>{}
 }
 scene.updateMatrixWorld(true)
 scene.matrixWorldAutoUpdate=false
 const byMat=new Map()
 scene.traverse(o=>{
  if(!o.isMesh||o.geometry!==cube||o.children.length)return
  if(!byMat.has(o.material))byMat.set(o.material,[])
  byMat.get(o.material).push(o)
 })
 const targets=[]
 for(const [m,objs] of byMat)if(objs.length>=4){
  const batch=new T.InstancedMesh(cube,m,objs.length);batch.userData.instances=objs
  objs.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);o.visible=false})
  scene.add(batch)
 }
 scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{if(o.isMesh)targets.push(o)})
 window.officeEntry?.advance(92)
 return {renderer,scene,camera,targets,props,door,loadPrints,refreshWindow}
}
