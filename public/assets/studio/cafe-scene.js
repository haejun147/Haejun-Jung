// A fixed table in a walkable room. The original counter and recording booth
// form the front elevation, with a wraparound view of Seoul to its left.
function buildCafe(world,[room,grain,office,sky,clouds]){
  const T=window.THREE
  const scene=world.scene=new T.Scene()
  world.renderer=new T.WebGLRenderer({canvas:world.canvas,antialias:true,alpha:false,powerPreference:'low-power'})
  // Only broad highlights come from the room reflection. Keep the full
  // photographs on the walls and make the lighting probe much smaller.
  const probe=document.createElement('canvas')
  probe.width=512;probe.height=256
  probe.getContext('2d').drawImage(room,0,0,512,256)
  const reflection=new T.CanvasTexture(probe)
  reflection.colorSpace=T.SRGBColorSpace
  reflection.mapping=T.EquirectangularReflectionMapping
  reflection.needsUpdate=true
  scene.environment=reflection
  const sun=new T.DirectionalLight(0xffd5a0,1.85)
  sun.position.set(-4,4,2)
  scene.add(new T.HemisphereLight(0xffeed9,0xc79b7b,1.51),sun)

  const exterior=world.exterior=window.cafeWindow(T,sky,clouds,room)
  window.makeCafeShell({T,scene,room,grain,glass:exterior.glass})
  world.lounge=window.makeCafeLounge({T,scene,grain,room,office})
  const {menu,vase}=window.makeCafeTable(T,scene,grain)
  world.vase=vase
  menu.userData.cafe='menu'
}

window.cafeScene=function({world,images,selection,open,listen,leave,enabled,guide}){
  if(!world.renderer)buildCafe(world,images)
  const {canvas,scene,renderer,exterior,lounge,vase}=world
  const T=window.THREE,{clamp,smoothstep}=T.MathUtils
  const camera=new T.PerspectiveCamera(48,1,.018,16)
  const ray=new T.Raycaster(),pointer=new T.Vector2()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pane=new T.Frustum(),matrix=new T.Matrix4(),panes=[]
  scene.traverse(o=>{
    if(o.isMesh&&o.material===exterior.glass)panes.push(new T.Box3().setFromObject(o))
  })
  let entry,w,h,dead=false,falling=false,weatherTimer,standing=false
  const windowSeat={x:-1.63,z:-.68,yaw:1.02,pitch:-.045}
  const aisle={x:-1.18,z:1.4}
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
    if(world.dish?.name===key)return
    const next=window.makeCafeServing(T,key)
    if(world.dish)release(world.dish)
    scene.add(next)
    world.dish=next
    next.position.set(.113,0,.04)
    next.userData.cafe='menu'
    if(w)render()
  }
  serve(selection)
  function canStand(x,z){
    return x> -2.44&&x<3.24&&z> -3.14&&z<3.0&&x*x+z*z>.67*.67&&lounge.canStand(x,z)
  }

  function render(){
    clearTimeout(weatherTimer)
    if(dead||!w||!h)return
    const {x,z}=camera.position,distance=Math.hypot(x,z)
    // Stand up from the low seat as the visitor moves into the aisle.
    camera.position.y=.319+.495*smoothstep(distance,.86,1.64)
    const away=Math.hypot(x-entry.x,z-entry.z)>.43||
      Math.cos(camera.rotation.y-entry.yaw)<.56||Math.abs(camera.rotation.x-entry.pitch)>.55
    if(standing!==away){standing=away;guide.textContent=away?'Table':'Window'}
    exterior.tick(reduced.matches?0:performance.now())
    renderer.render(scene,camera)
    if(!falling||reduced.matches||document.hidden||!enabled())return
    pane.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    if(panes.some(box=>pane.intersectsBox(box)))weatherTimer=setTimeout(animateWeather,58)
  }
  function animateWeather(){
    if(!document.hidden&&enabled())render()
  }
  function setWeather(data){
    falling=exterior.set(data)
    if(w)animateWeather()
    else resize()
  }
  function resize(){
    if(dead||w===canvas.clientWidth&&h===canvas.clientHeight)return
    w=canvas.clientWidth;h=canvas.clientHeight
    if(!w||!h)return
    const ratio=w/h,portrait=ratio<.84
    const fov=clamp(2*Math.atan(.27/(.82*ratio))*180/Math.PI,48,80)
    const f=fov*Math.PI/360
    const yaw=portrait ? .555 : clamp(.665-Math.atan(.68*ratio*Math.tan(f)),.158,.42)
    entry={x:Math.sin(yaw)*.785,z:Math.cos(yaw)*.785,yaw,
      pitch:portrait ? -.082 : -.095}
    windowSeat.yaw=portrait ? .802 : 1.02
    camera.aspect=ratio
    camera.fov=fov
    camera.updateProjectionMatrix()
    if(!standing){
      camera.position.set(entry.x,.319,entry.z)
      camera.rotation.set(entry.pitch,entry.yaw,0,'YXZ')
    }
    // Keep the blossoms just left of the menu on the narrower tabletop view.
    const across=clamp(.4*ratio*Math.tan(f)*2,.27,.35)
    vase.position.set(-across*Math.cos(yaw)-.23*Math.sin(yaw),0,
      across*Math.sin(yaw)-.23*Math.cos(yaw))
    const d=Math.min(devicePixelRatio,2,Math.sqrt(2100000/(w*h)))
    const width=Math.round(w*d),height=Math.round(h*d)
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
    render()
  }
  function hit(x,y){
    const rect=canvas.getBoundingClientRect()
    pointer.set(2*(x-rect.left)/w-1,1-2*(y-rect.top)/h)
    ray.setFromCamera(pointer,camera)
    const near=ray.intersectObjects(scene.children,true)[0]
    if(!near)return
    let obj=near.object
    while(obj&&!obj.userData.cafe)obj=obj.parent
    let key=obj?.userData.cafe
    if(key==='office')return {study:true}
    if(key==='floor')return {floor:near.point}
    if(key==='counter'){
      const {x:u,y:v}=near.uv
      if(u>.59&&v>.14&&v<.84)key='music'
      else if(u>.136&&u<.51&&v<.58)key='menu'
      else return
    }
    if(key)return {photo:key}
  }
  function showWindow(){
    if(camera.position.x< -1.12)visitor.goTo(windowSeat)
    else visitor.goTo({...windowSeat,via:aisle})
  }
  function showTable(){
    if(camera.position.x< -.65)visitor.goTo({...entry,via:aisle})
    else visitor.goTo(entry)
  }
  function inspect(key){
    if(key==='window')showWindow()
    if(key==='menu')open()
    if(key==='music')listen()
  }
  const visitor=window.museumVisitor({canvas,camera,render,canStand,hit,inspect,enabled,door:lounge.door,leave})
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  document.addEventListener('visibilitychange',animateWeather)
  reduced.addEventListener('change',animateWeather)
  return {
    setWeather,refresh:animateWeather,
    navigate(){if(standing)showTable();else showWindow()},
    serve(key){serve(key);if(standing)showTable()},
    destroy(){
      if(dead)return
      dead=true
      visitor.destroy()
      clearTimeout(weatherTimer)
      document.removeEventListener('visibilitychange',animateWeather)
      reduced.removeEventListener('change',animateWeather)
      observer.disconnect()
    }
  }
}
