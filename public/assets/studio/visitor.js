// Start fetching on intent. On fast connections the office also gives
// each room a head start once its own first frame has actually painted.
;(()=>{
  const work=new Set()
  const base=document.currentScript.src,posters=new Map()
  window.roomPoster=function(key){
    let file=matchMedia('(max-aspect-ratio:17/20)').matches?'foyer-mobile.jpg':'foyer.jpg'
    if(key==='coffee'){
      const hour=(new Date().getUTCHours()+9)%24
      const day=window.seoulSun?window.seoulSun().elevation>-5:hour>=6&&hour<19
      file='seat-'+(day?'day':'night')+(innerWidth/innerHeight<.84?'-mobile':'')+'.jpg'
    }
    const src=new URL(file,base).href
    if(posters.get(key)?.src!==src){
      const image=new Image()
      image.fetchPriority='low'
      image.src=src
      posters.set(key,image)
      image.decode().catch(()=>posters.delete(key))
    }
    return src
  }
  window.warmRoom=function(key){
    if(key==='entrance')key='gallery'
    const load=key==='gallery'?window.prepareGallery:key==='coffee'?window.prepareCafe:null
    if(!load)return
    window.roomPoster(key)
    if(work.has(key))return
    work.add(key)
    load().catch(()=>work.delete(key))
  }
  function intent(e){window.warmRoom(e.target.closest?.('[data-view]')?.dataset.view)}
  for(const type of ['pointerover','focusin','pointerdown'])document.addEventListener(type,intent,{passive:true})

  const office=document.getElementById('world'),connection=navigator.connection
  if(!office||connection?.saveData||/2g|3g/.test(connection?.effectiveType))return
  const firstFrame=new MutationObserver(()=>{
    if(!office.classList.contains('ready'))return
    firstFrame.disconnect()
    const prepare=()=>{
      if(document.hidden||document.querySelector('dialog[open]'))return
      window.warmRoom('coffee')
      window.warmRoom('gallery')
    }
    if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1500})
    else setTimeout(prepare,260)
  })
  firstFrame.observe(office,{attributes:true,attributeFilter:['class']})
})()

// Only detached, stopped rooms are kept. A quick trip back to the desk
// shouldn't force a fresh graphics context, shader compile and texture upload.
window.roomCache=(()=>{
  const idle=new Map()
  const compact=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
  function dispose(room){
    const {renderer,scene,hall,exterior}=room
    hall?.floor.dispose()
    exterior?.dispose()
    const resources=new Set([scene.environment])
    scene.traverse(o=>{
      if(!o.isMesh)return
      if(o.isInstancedMesh)resources.add(o)
      resources.add(o.geometry)
      for(const mat of [o.material].flat()){
        resources.add(mat)
        for(const item of Object.values(mat))if(item?.isTexture)resources.add(item)
      }
    })
    for(const item of resources)item?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  function drop(key){
    const room=idle.get(key)
    if(!room)return
    clearTimeout(room.timer)
    idle.delete(key)
    dispose(room)
  }
  function take(key){
    if(compact)for(const other of idle.keys())if(other!==key)drop(other)
    const room=idle.get(key)
    if(!room)return null
    if(room.renderer.getContext().isContextLost()){drop(key);return null}
    clearTimeout(room.timer)
    idle.delete(key)
    return room
  }
  function save(key,room){
    drop(key)
    if(document.hidden||room.renderer.getContext().isContextLost())return dispose(room)
    room.timer=setTimeout(()=>drop(key),compact?12000:35000)
    idle.set(key,room)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)for(const key of idle.keys())drop(key)
  })
  return {take,save,dispose}
})()

// Shared walking controls. No animation loop runs while the room is still.
window.museumVisitor=function({canvas,camera,render,canStand,hit,inspect,enabled,door,leave}){
  const pos=camera.position,rot=camera.rotation
  const keys=new Set(),pointers=new Map(),controller=new AbortController()
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
  const original={cursor:canvas.style.cursor,touchAction:canvas.style.touchAction}
  canvas.style.touchAction='none'
  canvas.style.cursor='grab'
  let frame=0,last=0,goal=null,tour=null,hover=null,dragged=false,dirty=false
  let leaving=0

  function on(node,name,handler,options={}){
    node.addEventListener(name,handler,{...options,signal:controller.signal})
  }
  function schedule(){
    if(!frame&&!controller.signal.aborted){
      frame=requestAnimationFrame(tick)
      if(!last)last=performance.now()
    }
  }
  function interrupt(){
    if(tour?.fade)canvas.style.opacity=tour.opacity
    goal=tour=hover=null
    door.aim(0)
    canvas.style.cursor='grab'
  }
  function stop(){
    interrupt()
    keys.clear()
    for(const id of pointers.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
    pointers.clear()
    cancelAnimationFrame(frame)
    frame=last=leaving=0
    if(door.reset()&&!controller.signal.aborted)render()
  }
  function destroy(){
    controller.abort()
    stop()
    Object.assign(canvas.style,original)
  }

  // Split large input deltas into small steps, sliding along blocked edges.
  function move(dx,dz){
    const x=pos.x,z=pos.z
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.035))
    dx/=count;dz/=count
    for(let i=0;i<count;i++){
      if(canStand(pos.x+dx,pos.z+dz)){pos.x+=dx;pos.z+=dz}
      else if(dx&&canStand(pos.x+dx,pos.z))pos.x+=dx
      else if(dz&&canStand(pos.x,pos.z+dz))pos.z+=dz
      else break
    }
    const changed=x!==pos.x||z!==pos.z
    dirty=dirty||changed
    return changed
  }
  function walk(right,forward){
    const c=Math.cos(rot.y),s=Math.sin(rot.y)
    move(right*c-forward*s,-right*s-forward*c)
  }
  function place(x,z,yaw,pitch){
    if(x===pos.x&&z===pos.z&&rot.y===yaw&&rot.x===pitch)return
    pos.x=x;pos.z=z
    rot.set(pitch,yaw,0,'YXZ')
    dirty=true
  }
  function goTo({x,z,yaw=rot.y,pitch=rot.x,via},immediate=false){
    if(controller.signal.aborted||!canStand(x,z))return
    stop()
    if(immediate||reduce.matches){
      place(x,z,yaw,pitch)
      if(dirty){dirty=false;render()}
      return
    }
    const dx=x-pos.x,dz=z-pos.z,angle=yaw-rot.y
    // Default to the gallery arch. A room may supply its own control point.
    const crossing=pos.z*z<0,from=pos.x,startZ=pos.z
    const bend=via?from+x-2*via.x:crossing?from+x:0
    const atX=t=>from+dx*t-bend*t*(1-t)
    const atZ=t=>startZ+dz*t-(via?startZ+z-2*via.z:0)*t*(1-t)
    const steps=Math.ceil((Math.hypot(dx,dz)+Math.abs(bend))/.035)
    let fade=false
    for(let i=1;i<steps;i++){
      if(!canStand(atX(i/steps),atZ(i/steps))){fade=true;break}
    }
    tour={atX,atZ,yaw:rot.y,pitch:rot.x,duration:fade?390:crossing?1390:810,
      dyaw:Math.atan2(Math.sin(angle),Math.cos(angle)),dpitch:pitch-rot.x,
      start:performance.now(),fade,opacity:canvas.style.opacity}
    schedule()
  }
  function tick(now){
    frame=0
    if(!enabled()||document.hidden){stop();return}
    if(leaving&&now>=leaving){leave();return}
    const dt=clamp((now-last)/1000,0,.05)
    last=now
    if(tour){
      const t=tour,p=clamp((now-t.start)/t.duration,0,1)
      // Fade through an obstruction instead of travelling through its geometry.
      let fraction=p*p*(3-2*p)
      if(t.fade){
        fraction=p<.5?0:1
        canvas.style.opacity=p===1?t.opacity:String(Math.abs(2*p-1))
      }
      place(t.atX(fraction),t.atZ(fraction),t.yaw+t.dyaw*fraction,t.pitch+t.dpitch*fraction)
      if(p===1)tour=null
    }else if(keys.size){
      const held=(a,b)=>Number(keys.has(a)||keys.has(b))
      const right=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
      const forward=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
      const turn=Number(keys.has('KeyQ'))-Number(keys.has('KeyE'))
      if(turn&&dt){rot.y+=turn*dt*1.48;dirty=true}
      if(right||forward){
        const scale=dt*2.65/Math.hypot(right,forward)
        walk(right*scale,forward*scale)
      }
    }else if(goal&&dt){
      const dx=goal.x-pos.x,dz=goal.z-pos.z,d=Math.hypot(dx,dz)
      const step=Math.min(dt*3.25,d*(1-Math.exp(-7*dt)))
      if(d<.035||!move(dx/d*step,dz/d*step))goal=null
    }
    if(hover&&!tour&&!pointers.size&&!goal&&!keys.size){
      if(dirty)camera.updateMatrixWorld()
      const target=hit(hover.x,hover.y)
      canvas.style.cursor=target?.study||target?.photo!=null?'pointer':'grab'
      door.aim(target?.study ? .7 : 0)
      hover=null
    }
    const swinging=door.update(dt)
    if(dirty||swinging){dirty=false;render()}
    if(tour||keys.size||goal||swinging||leaving)schedule()
    else last=0
  }

  function activate(target){
    if(target?.study){
      if(reduce.matches)return leave()
      interrupt()
      keys.clear()
      door.aim(1.9)
      leaving=performance.now()+320
      schedule()
    }else if(target?.photo!=null)inspect(target.photo)
  }
  on(canvas,'keydown',e=>{
    if(e.key!=='Enter'||!enabled()||e.repeat||leaving||pointers.size)return
    e.preventDefault()
    activate(hit(innerWidth/2,innerHeight/2))
  })
  on(canvas,'pointerdown',e=>{
    if(!enabled()||leaving||e.button===1)return
    interrupt()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    dragged=pointers.size>1||e.button!==0
  })
  on(canvas,'pointermove',e=>{
    if(!enabled()||leaving)return
    const point=pointers.get(e.pointerId)
    if(!point){
      if(e.pointerType==='mouse'){hover={x:e.clientX,y:e.clientY};schedule()}
      return
    }
    const dx=e.clientX-point.x,dy=e.clientY-point.y
    if(!dragged&&Math.hypot(dx,dy)<(e.pointerType==='touch'?7:4))return
    dragged=true;canvas.style.cursor='grabbing'
    point.x=e.clientX;point.y=e.clientY
    if(pointers.size>1||e.shiftKey||e.buttons===2){
      const k=.009/pointers.size
      walk(-dx*k,-dy*k)
    }else{
      const k=e.pointerType==='touch' ? .0056 : .0037
      place(pos.x,pos.z,rot.y+dx*k,clamp(rot.x+dy*k,-1.35,Math.PI/2-.005))
    }
    schedule()
  })
  on(canvas,'pointerup',e=>{
    if(!pointers.delete(e.pointerId)||pointers.size)return
    canvas.style.cursor='grab'
    if(!enabled()||dragged)return
    const target=hit(e.clientX,e.clientY)
    if(target?.floor){
      keys.clear()
      goal={x:target.floor.x,z:target.floor.z}
      schedule()
    }else activate(target)
  })
  on(canvas,'pointerleave',()=>{
    if(leaving)return
    hover=null
    if(!pointers.size)canvas.style.cursor='grab'
    door.aim(0)
    schedule()
  })
  for(const name of ['lostpointercapture','pointercancel']){
    on(canvas,name,e=>{if(pointers.has(e.pointerId))stop()})
  }
  on(canvas,'contextmenu',e=>e.preventDefault())
  on(canvas,'wheel',e=>{
    if(!enabled()||leaving||e.ctrlKey)return
    e.preventDefault();interrupt()
    const k=e.deltaMode===1 ? .04 : e.deltaMode===2 ? .35 : .003
    walk(clamp(k*e.deltaX,-.48,.48),clamp(-k*e.deltaY,-.48,.48))
    schedule()
  },{passive:false})
  on(window,'keydown',e=>{
    if(!enabled()||leaving||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||
        e.target.isContentEditable||e.target.matches?.('textarea,input,select'))return
    if(!/^(Key[WASDQE]|Arrow(Left|Right|Up|Down))$/.test(e.code))return
    e.preventDefault()
    interrupt()
    keys.add(e.code)
    schedule()
  })
  on(window,'keyup',e=>keys.delete(e.code))
  on(window,'blur',stop)
  on(document,'visibilitychange',()=>{if(document.hidden)stop()})
  return {goTo,stop,destroy}
}
