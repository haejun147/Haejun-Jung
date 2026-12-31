(()=>{
const $=id=>document.getElementById(id),canvas=$('world'),hint=$('hint')
const wallClock=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'})
const names={desktop:'Contrarian Entrepreneurship',coffee:'Café Haejun',note:'Leave a note',gallery:'Gallery',library:'Library',music:'Music',globe:'Places I’ve been',art:'Jazz print'}
let home=()=>{},request=()=>{},stop=()=>{}
const studyURL=location.href.split('#')[0]
const sections=new Set(['about','coffee','gallery','library','cv','note','desktop','globe','art'])
function open(key,photo,record=true){
 hint.hidden=true;stop()
 if(key==='music')return studySound.toggle()
 if(!sections.has(key))return
 const previous=document.querySelector('body>dialog[open]')
 if(record){
  const method=previous?'replaceState':'pushState'
  history[method]({studyView:key,photo},'',studyURL+'#'+key)
 }
 if(previous){
  previous.close()
  // A new section may reuse this id before the queued close event fires.
  if(previous.id==='study-view')previous.remove()
 }
 if(key==='globe'){
  const frame=$('atlas').querySelector('iframe')
  if(!frame.getAttribute('src'))frame.src='/assets/studio/atlas.html'
  return $('atlas').showModal()
 }
 if(key==='desktop')return $('display').showModal()
 if(key==='art')return $('art').showModal()
 showStudyContent(key,()=>request(),photo??null)
}
// One history entry for the open page keeps the camera where the visitor left it.
addEventListener('popstate',event=>{
 const section=event.state?.studyView
 if(sections.has(section))open(section,event.state.photo,false)
 else for(const d of [...document.querySelectorAll('dialog[open]')].reverse())d.close()
})
document.addEventListener('close',event=>{
 if(event.target.parentElement===document.body&&history.state?.studyView&&!document.querySelector('body>dialog[open]'))history.back()
},true)
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-view]')
 if(link)open(link.dataset.view)
})
$('name').onclick=()=>home()
$('close').onclick=()=>$('display').close()
$('art').querySelector('button').onclick=()=>$('art').close()
$('atlas').querySelector('button').onclick=()=>$('atlas').close()
for(const d of document.querySelectorAll('dialog'))d.onclose=()=>request()
addEventListener('message',e=>{
 const active=document.querySelector('dialog[open] iframe')
 if(e.data==='study:close'&&active&&e.source===active.contentWindow)active.closest('dialog').close()
})
function clock(){document.querySelector('time').textContent=wallClock.format(new Date())}
clock()
const keys=new Set(),pointers=new Map()
const initialSection=location.hash.slice(1)
if(sections.has(initialSection)){
 if(history.state?.studyView===initialSection)open(initialSection,history.state.photo,false)
 else{
  history.replaceState(null,'',studyURL)
  open(initialSection)
 }
}
function fallback(error){
 console.error(error)
 canvas.hidden=true
 $('start').hidden=false
 $('name').onclick=()=>location.reload()
 window.officeEntry?.fallback()
}
function walk({renderer,scene,camera,targets,props,door,loadPrints}){
 const T=THREE,clamp=T.MathUtils.clamp,ray=new T.Raycaster(),pos=camera.position
 // Fixed globe, moving camera. The browser animates only the lights' opacity
 // between movements, leaving the WebGL canvas asleep between clock ticks.
 const earth=props.earth,center=new T.Vector3().setFromMatrixPosition(earth.matrixWorld)
 const localRadius=earth.geometry.parameters.radius
 const pins=TRAVEL_PLACES.map(([place,,lat,lon],i)=>{
  const el=document.createElement('i')
  el.dataset.place=place;el.hidden=true
  el.style.animationDelay=-(i*.81%3)+'s'
  el.style.animationDuration=(2.2+i%7*.26)+'s'
  $('lights').append(el)
  const point=new T.Vector3().setFromSphericalCoords(localRadius,T.MathUtils.degToRad(90-lat),T.MathUtils.degToRad(lon+90))
  point.applyMatrix4(earth.matrixWorld)
  return {point,el,normal:point.clone().sub(center).normalize()}
 })
 const projected=new T.Vector3(),direction=new T.Vector3(),eye=new T.Vector3()
 const blockers=targets.filter(m=>m.userData.occluder)
 const sight=new T.Raycaster()
 const viewMatrix=new T.Matrix4()
 function placeLights(){
  const view=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  if(view.equals(viewMatrix))return
  viewMatrix.copy(view)
  const distance=center.distanceTo(pos)
  const size=clamp(innerHeight*camera.projectionMatrix.elements[5]*.00083/distance,.55,1.45)
  for(const {el,point,normal} of pins){
   projected.copy(point).applyMatrix4(view)
   const {x,y,z}=projected
   let visible=Math.abs(z)<=1&&Math.abs(x)<=1&&Math.abs(y)<=1&&eye.subVectors(pos,point).dot(normal)>0
   if(visible&&blockers.length){
    sight.set(pos,direction.subVectors(point,pos).normalize());sight.far=eye.length()
    if(sight.intersectObjects(blockers,false).length)visible=false
   }
   if(el.hidden===visible)el.hidden=!visible
   if(visible)el.style.transform='translate3d('+((1+x)*innerWidth*.5-2)+'px,'+((1-y)*innerHeight*.5-2)+'px,0) scale('+size+')'
  }
 }
 let yaw,pitch,goal,pending=false,dirty=true,last=0,drag,hover,settle=0,pixelRatio=1,low=false,frames=0,dtMean=17
 // Load the map only on the first direct hover, never during office entry.
 const baseMap=earth.material.map
 let detail,loadingMap=false,lastUV
 function countryHint(uv){
  lastUV=uv
  if(uv&&!detail&&!loadingMap){
   loadingMap=true
   const script=document.createElement('script')
   script.src='/assets/studio/countries.js'
   script.onerror=()=>{loadingMap=false}
   script.onload=()=>{
    const panel=document.createElement('canvas')
    const w=panel.width=1024,h=panel.height=512
    const c=panel.getContext('2d'),paths=[]
    c.drawImage(baseMap.image,0,0,w,h)
    const ids=window.mapBorders(c,w,h,(id,path)=>paths[id]=path)
    const atlas=new T.CanvasTexture(panel)
    atlas.colorSpace=T.SRGBColorSpace
    detail={w,h,c,ids,paths,atlas,base:c.getImageData(0,0,w,h),active:0}
    if(lastUV&&!hint.hidden){const name=countryHint(lastUV);if(name)hint.textContent=name;request()}
   }
   document.head.append(script)
  }
  if(!detail)return
  const {w,h,c,ids,paths,atlas,base}=detail
  const id=uv?ids[Math.min(h-1,Math.floor((1-uv.y)*h))*w+Math.min(w-1,Math.floor(uv.x*w))]:0
  if(detail.active!==id){
   detail.active=id
   if(id){
    c.putImageData(base,0,0)
    c.fillStyle='#ffad54';c.strokeStyle='#fff0c2';c.lineWidth=2
    c.fill(paths[id],'evenodd');c.stroke(paths[id]);atlas.needsUpdate=true
   }
   earth.material.map=earth.material.emissiveMap=id?atlas:baseMap
   dirty=true
  }
  return id?window.ATLAS_COUNTRIES[id-1][0]:null
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.fov=camera.aspect<.7?clamp(65+( .46-camera.aspect)*70,62,78):camera.aspect<1.15?52:camera.aspect<1.55?44:39
  camera.updateProjectionMatrix()
  pixelRatio=Math.min(devicePixelRatio,Math.sqrt(2850000/(innerWidth*innerHeight)),2)
  renderer.setPixelRatio(pixelRatio);renderer.setSize(innerWidth,innerHeight,false);low=false;request()
 }
 const blocked=(x,z)=>Math.abs(x)<1.2&&z>-.57&&z<.61||
  Math.abs(x+.08)<.51&&z>.49&&z<1.213||
  x>1.06&&z>3.02||Math.abs(x)<.63&&z< -2.4
 function move(dx,dz){
  const x=clamp(pos.x+dx,-3.01,3.01),z=clamp(pos.z+dz,-2.8,4.16)
  if(!blocked(x,pos.z))pos.x=x
  if(!blocked(pos.x,z))pos.z=z
 }
 const hoverNames=()=>{const el=$('tools').querySelector('time');return 'Boston · '+el.textContent}
 function translate(right,forward){
  move(right*Math.cos(yaw)-forward*Math.sin(yaw),-right*Math.sin(yaw)-forward*Math.cos(yaw))
 }
 function pick(x,y){
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
  const result=ray.intersectObjects(targets,false)
  if(!result.length)return {}
  const r=result[0]
  let o=r.object.userData.instances?.[r.instanceId]||r.object
  while(o&&!o.userData.key)o=o.parent
  return {uv:r.object===earth?r.uv:null,point:r.point,key:o?.userData.key,photo:o?.userData.photo}
 }
 let entering=0
 stop=()=>{
  clearTimeout(entering);entering=0;door.reset();countryHint(null)
  goal=null;keys.clear();drag=null;hover=null;pointers.clear();hint.hidden=true
  canvas.style.cursor='grab'
 }
 function enterGallery(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return open('gallery')
  stop()
  door.aim(1.9)
  entering=setTimeout(()=>open('gallery'),320)
  request()
 }
 home=()=>{
  stop()
  const tall=innerWidth/innerHeight<.7
  const depth=tall?clamp(1.57/camera.aspect,2.52,3.62):clamp(2.5/camera.aspect,1.825,2.65)
  pos.set(tall?-.06:-.139,1.28,depth)
  yaw=tall?-.028:camera.aspect<.82?-.06:-.006
  pitch=tall?-.125:-.105;request()
 }
 function rove(){
  if(pending||document.hidden||canvas.hidden)return
  pending=true;requestAnimationFrame(frames?draw:firstDraw)
 }
 function firstDraw(ms){
  // The initial render runs outside the promise that builds the scene.
  try{draw(ms)}catch(error){fallback(error)}
 }
 request=()=>{dirty=true;rove()}
 function draw(ms){
  pending=false
  if(document.hidden||document.querySelector('dialog[open]'))return
  const elapsed=ms-last,dt=clamp(elapsed/1000,0,.055)
  last=ms
  if(keys.size){
   const pressed=(a,b)=>+(keys.has(a)||keys.has(b))
   const dx=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),dz=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')
   const len=Math.max(1,Math.hypot(dx,dz));translate(dx*dt*1.7/len,dz*dt*1.7/len)
   yaw+=((+keys.has('KeyQ'))-(+keys.has('KeyE')))*dt*1.54;dirty=true
  }else if(goal){
   const x=pos.x,z=pos.z,dx=goal.x-x,dz=goal.z-z
   const f=Math.min(.18,1.95*dt/Math.max(.01,Math.hypot(dx,dz)))
   move(dx*f,dz*f);dirty=true
   if(Math.hypot(dx,dz)<.039||Math.abs(x-pos.x)+Math.abs(z-pos.z)<.0001)goal=null
  }
  const moving=!!(keys.size||goal||drag?.moved||ms<settle)
  if(hover&&!moving&&!entering){
   const {key,uv}=pick(hover.x,hover.y)
   const country=countryHint(uv)
   door.aim(key==='entrance'?1:0)
   canvas.style.cursor=key?'pointer':'grab';hint.hidden=!key||key==='entrance'
   if(!hint.hidden){hint.textContent=key==='clock'?hoverNames():country||names[key];hint.style.left=clamp(hover.x,120,innerWidth-120)+'px';hint.style.top=Math.max(51,hover.y-16)+'px'}
   hover=null
  }
  if(moving&&!entering)door.aim(0)
  const swinging=door.update(dt)
  if(swinging)dirty=true
  if(moving&&elapsed<120&&frames>1){
   dtMean=dtMean*.89+elapsed*.11
   if(!low&&dtMean>24){renderer.setPixelRatio(Math.min(pixelRatio*.76,1));low=true}
  }
  if(!moving&&low){renderer.setPixelRatio(pixelRatio);low=false;dirty=true}
  if(dirty){
   camera.rotation.set(pitch,yaw,0,'YXZ')
   renderer.render(scene,camera);placeLights();dirty=false;frames++
   if(frames===1){
    if(renderer.getContext().isContextLost())throw Error('Office graphics context lost')
    canvas.classList.add('ready')
    $('start').hidden=true
    window.officeEntry?.finish()
    requestAnimationFrame(()=>loadPrints(request))
   }
  }
  if(keys.size||goal||ms<settle||swinging)rove()
 }
 canvas.onpointerdown=e=>{
  if(window.officeEntry||entering)return
  countryHint(null);canvas.setPointerCapture(e.pointerId);hint.hidden=true;hover=null;goal=null
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:pointers.size>1}
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!drag){
   if(e.pointerType==='mouse'){hover={x:e.clientX,y:e.clientY};rove()}
   return
  }
  const [x,y]=pointers.get(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<4)return
  drag.moved=true;canvas.style.cursor='grabbing'
  if(pointers.size>1||e.buttons===2||e.shiftKey)translate((x-e.clientX)*.004,(y-e.clientY)*.004)
  else {yaw=drag.yaw+dx*.0037;pitch=clamp(drag.pitch+dy*.0037,-1.44,1.33)}
  request()
 }
 canvas.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(pointers.size){
   const [x,y]=pointers.values().next().value;drag={x,y,yaw,pitch,moved:true};return
  }
  const click=drag&&!drag.moved
  drag=null;canvas.style.cursor='grab';request()
  if(!click)return
  const {point,key,photo}=pick(e.clientX,e.clientY)
  if(key==='entrance')return enterGallery()
  if(key==='music')e.stopPropagation()
  if(key)open(key,photo)
  else if(point){goal=point;request()}
 }
 canvas.onpointerleave=()=>{countryHint(null);hover=null;hint.hidden=true;if(!entering){door.aim(0);rove()}}
 canvas.onpointercancel=()=>{stop();request()}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{
  if(window.officeEntry||e.ctrlKey)return
  e.preventDefault();countryHint(null);hint.hidden=true;goal=hover=null
  translate(clamp(e.deltaX*.002,-.23,.23),clamp(-e.deltaY*.002,-.23,.23))
  settle=performance.now()+140;request()
 }
 addEventListener('keydown',e=>{
  if(window.officeEntry||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.code==='Home'||e.code==='Escape'){home();return}
  if(!/^(Key[WASDQE]|Arrow(Left|Right|Up|Down))$/.test(e.code))return
  e.preventDefault();keys.add(e.code);countryHint(null);hover=null;goal=null;hint.hidden=true;request()
 })
 addEventListener('keyup',e=>{if(keys.delete(e.code))request()})
 addEventListener('blur',stop)
 addEventListener('resize',resize)
 function update(){
  if(document.hidden||document.querySelector('dialog[open]'))return
  clock();props.updateClock();props.clock.updateMatrixWorld(true);request()
 }
 document.addEventListener('visibilitychange',()=>document.hidden?stop():update())
 setInterval(update,1000)
 resize();home();update()
}
Promise.resolve().then(()=>createStudy(canvas)).then(walk).catch(fallback)
})()
