// Seated view. The counter and recording booth are a photographic backdrop.
// The table, paper, ceramic, glass and each serving are independent 3D objects.
window.cafeScene=function({canvas,images:[room,wood],selection,open,listen}){
  const T=window.THREE,clamp=T.MathUtils.clamp
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.02,16)
  const material=new T.Texture(room)
  material.colorSpace=T.SRGBColorSpace
  material.needsUpdate=true
  const interior=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:material}))
  const reflection=material.clone()
  reflection.mapping=T.EquirectangularReflectionMapping
  scene.environment=reflection
  const sun=new T.DirectionalLight(0xffd5a0,1.85)
  sun.position.set(-4,4,2)
  scene.add(interior,new T.HemisphereLight(0xffeed9,0xc79b7b,1.51),sun)
  const {menu,vase}=window.makeCafeTable(T,scene,wood)
  const ray=new T.Raycaster(),pointer=new T.Vector2()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const controls=new AbortController(),signal=controls.signal
  const on=(name,handler,opts)=>canvas.addEventListener(name,handler,{...opts,signal})
  let portrait,w,h,frame=0,drag=null,dish,front=0,pan,tilt=0,zoom=0,wanted=0
  const origin=new T.Vector3(),base=menu.rotation.y
  function release(root){
    const owned=new Set()
    root.traverse(o=>{
      if(!o.isMesh)return
      owned.add(o.geometry)
      if(o.isInstancedMesh)owned.add(o)
      for(const m of [o.material].flat()){
        owned.add(m)
        for(const field of ['map','bumpMap','normalMap','alphaMap','emissiveMap','roughnessMap'])
          if(m[field])owned.add(m[field])
      }
    })
    for(const o of owned)o.dispose()
    root.removeFromParent()
  }
  function serve(key){
    const next=window.makeCafeServing(T,key)
    if(dish)release(dish)
    scene.add(next)
    dish=next
    dish.position.set(.113,0,.04)
    if(w)render()
  }
  serve(selection)
  function render(){
    const ratio=w/h,lean=pan*(portrait ? .17 : .29)
    const dist=(portrait ? .83 : .765)-zoom*(portrait ? .055 : .13)
    const high=portrait ? .329 : .315
    const fov=portrait ? clamp(2*Math.atan(.287/(dist*ratio))*180/Math.PI,52,84) : 43
    camera.aspect=ratio
    camera.fov=fov
    camera.updateProjectionMatrix()
    camera.position.set(-Math.sin(lean)*dist,high+tilt*.06,Math.cos(lean)*dist)
    const pitch=portrait ? Math.atan(.59*Math.tan(fov*Math.PI/360))-Math.atan(high/dist) : -.146-zoom*.084
    camera.rotation.set(pitch-tilt*.081,-lean,0,'YXZ')
    // Keep the skyline level as the visitor looks across the table.
    const height=2*4.4*Math.tan(fov*Math.PI/360),width=ratio*height
    const scale=Math.max(height/room.height,width/room.width)*(1.043+zoom*.13)
    const bw=room.width*scale,bh=room.height*scale
    interior.scale.set(bw,bh,1)
    interior.quaternion.copy(camera.quaternion)
    origin.set(-pan*(bw-width)*.5,tilt*(bh-height)*.5,-4.4)
    interior.position.copy(origin.applyQuaternion(camera.quaternion)).add(camera.position)
    menu.rotation.y=base+front*.075
    renderer.render(scene,camera)
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h)return
    const narrow=w/h<.84
    if(narrow!==portrait)pan=narrow?-.68:0
    portrait=narrow
    vase.visible=w/h>1.23
    const d=Math.min(devicePixelRatio,2,Math.sqrt(2450000/(w*h)))
    renderer.setSize(Math.round(w*d),Math.round(h*d),false)
    render()
  }
  function schedule(){
    if(!frame&&!signal.aborted)frame=requestAnimationFrame(()=>{
      frame=0
      front+=(wanted-front)*.23
      if(Math.abs(front-wanted)<.01)front=wanted
      render()
      if(front!==wanted)schedule()
    })
  }
  function pick(e){
    const rect=canvas.getBoundingClientRect()
    pointer.set(2*(e.clientX-rect.left)/w-1,1-2*(e.clientY-rect.top)/h)
    ray.setFromCamera(pointer,camera)
    const hit=ray.intersectObjects([menu,dish,interior],true)[0]
    if(!hit)return
    if(hit.object!==interior)return open
    const {x,y}=hit.uv
    if(x>.7&&x<.965&&y>.375&&y<.80)return listen
    if(x>.345&&x<.64&&y>.33&&y<.68)return open
  }
  function hover(action){
    canvas.style.cursor=action?'pointer':'grab'
    const next=action===open&&!reduced.matches?1:0
    if(wanted!==next){wanted=next;schedule()}
  }
  on('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan,tilt,moved:false}
  })
  on('pointermove',e=>{
    if(!drag){if(e.pointerType==='mouse')hover(pick(e));return}
    if(e.pointerId!==drag.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<6)return
    drag.moved=true;wanted=0;canvas.style.cursor='grabbing'
    pan=clamp(drag.pan-dx/(w*(portrait ? .74 : .41)),-1,1)
    tilt=clamp(drag.tilt-dy/h*2,-1,1)
    schedule()
  })
  on('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return
    const action=drag.moved?null:pick(e)
    drag=null;hover();action?.()
  })
  on('pointerleave',()=>{if(!drag)hover()})
  on('lostpointercapture',()=>{drag=null;hover()})
  on('wheel',e=>{
    if(e.ctrlKey)return
    e.preventDefault()
    zoom=clamp(zoom-e.deltaY*.002,0,1)
    pan=clamp(pan+e.deltaX*.003,-1,1)
    schedule()
  },{passive:false})
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    serve,
    destroy(){
      controls.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      release(scene)
      reflection.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    }
  }
}
