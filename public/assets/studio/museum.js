(()=>{
 // Only the existing study prints are shared. Other hall resources stay off the critical path.
 const shared=Object.fromEntries(Object.entries(window.TEXTURES||{}).filter(([id])=>/^p\d+$/.test(id)))
 let pending
 function galleryAssets(){
   if(!pending)pending=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src='/assets/studio/stones.js'
     script.onload=()=>resolve({...shared,...window.HALL_ASSETS})
     script.onerror=()=>{pending=null;reject(Error('Unable to load the exhibition'))}
     document.head.append(script)
   })
   return pending
 }
 const decode=async src=>{
   const im=new Image()
   im.src=src;await im.decode()
   return im
 }
 window.mountMuseum=async function(dialog,photos,initial,fallback){
   const body=dialog.querySelector('.s-body')
   const study=document.createElement('button')
   study.className='museum-study'
   study.type='button'
   study.textContent='Office'
   study.setAttribute('aria-label','Return to Office')
   study.onclick=()=>dialog.close()
   const canvas=document.createElement('canvas')
   canvas.className='museum-world'
   canvas.setAttribute('aria-label','Photography galleries')
   dialog.classList.add('is-museum')
   body.append(canvas)
   if(initial==null)body.classList.add('museum-entry')
   const controller=new AbortController()
   let ui,visitor,renderer,scene,hall,observer
   function destroy(){
     controller.abort();observer?.disconnect()
     ui?.destroy();visitor?.destroy()
     hall?.floor.dispose()
     if(scene){
       const resources=new Set([scene.environment])
       scene.traverse(o=>{
         if(!o.isMesh)return
         if(o.isInstancedMesh)resources.add(o)
         resources.add(o.material);resources.add(o.material.map);resources.add(o.geometry)
       })
       resources.forEach(item=>item?.dispose())
     }
     renderer?.dispose()
     renderer?.forceContextLoss()
     canvas.remove()
   }
   dialog.addEventListener('close',destroy,{once:true,signal:controller.signal})
   function flat(){
     if(!dialog.open||controller.signal.aborted)return
     destroy()
     body.classList.remove('museum-entry')
     dialog.classList.remove('is-museum')
     dialog.querySelector('.s-top').prepend(study)
     fallback()
   }
   try{
     const T=window.THREE
     if(!T||!window.WebGLRenderingContext)return flat()
     const assets=await galleryAssets()
     const paths=photos.map((_,i)=>assets['p'+(i+1)])
     const [atlas,studyImage,skyImage,...images]=await Promise.all([
       decode(assets.atlas),decode(assets.study).catch(()=>null),decode(assets.sky).catch(()=>null),...paths.map(decode)
     ])
     if(!dialog.open)return
     renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
     canvas.addEventListener('webglcontextlost',flat,{signal:controller.signal})
     scene=new T.Scene()
     scene.background=new T.Color(0x231f1b)
     const camera=new T.PerspectiveCamera(56,1,.115,32)
     camera.position.y=1.56
     camera.rotation.order='YXZ'
     const prints=images.map(im=>{
       const map=new T.Texture(im)
       map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
       return map
     })
     hall=window.buildHall(T,scene,atlas,prints,studyImage,skyImage)
     const ray=new T.Raycaster(),mouse=new T.Vector2()
     function hit(x,y){
       const bounds=canvas.getBoundingClientRect()
       mouse.set(2*(x-bounds.left)/bounds.width-1,1-2*(y-bounds.top)/bounds.height)
       ray.setFromCamera(mouse,camera)
       const near=ray.intersectObjects(hall.targets,false)[0]
       if(!near)return null
       if(near.object===hall.floor.mesh)return {floor:near.point}
       let obj=near.object.userData.instances?.[near.instanceId]||near.object
       while(obj&&obj.userData.photo==null){
         if(obj.userData.study)return {study:true}
         obj=obj.parent
       }
       return obj?{photo:obj.userData.photo}:null
     }
     let current=0
     function render(){
       if(!dialog.open||controller.signal.aborted)return
       const room=camera.position.z>0?1:2
       if(room!==current){ui.room(room);current=room}
       hall.floor.reflect(renderer,camera)
       renderer.render(scene,camera)
     }
     function resize(){
       const w=body.clientWidth,h=body.clientHeight
       if(!w||!h)return
       const scale=Math.min(devicePixelRatio,2,Math.sqrt(2250000/(w*h)))
       renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
       camera.aspect=w/h
       camera.fov=T.MathUtils.clamp(59+12*(1/camera.aspect-.56),51,88)
       camera.updateProjectionMatrix()
       if(current)render()
     }
     function entrance(n){
       const narrow=camera.aspect<.85
       // Start under the panes, including on portrait screens. A vertical
       // look from the doorway should land on sky instead of a ceiling light.
       return n===1?(narrow?{x:0,z:7.87,yaw:0,pitch:.055}:{x:1.05,z:8.09,yaw:.14,pitch:.071}):
          (narrow?{x:.05,z:-3.46,yaw:.02,pitch:.035}:{x:1.35,z:-3.2,yaw:.18,pitch:.055})
     }
     function visit(i,immediate=false){
       visitor.goTo(hall.view(i,camera)||entrance(1),immediate)
       canvas.focus({preventScroll:true})
     }
     resize()
     ui=window.museumUI(dialog,photos,paths,{study,visit,showRoom:n=>visitor.goTo(entrance(n)),stop:()=>visitor.stop()})
     visitor=window.museumVisitor({canvas,camera,render,hit,canStand:hall.canStand,inspect:ui.inspect,
       enabled:ui.enabled,door:hall.door,leave:()=>dialog.close()})
     if(Number.isInteger(initial)&&photos[initial])visit(initial,true)
     else visitor.goTo(entrance(1),true)
     canvas.classList.add('ready')
     canvas.tabIndex=-1
     canvas.focus({preventScroll:true})
     observer=new ResizeObserver(resize)
     observer.observe(body)
   }catch(e){
     console.warn('Using the photographic collection view.',e)
     flat()
   }
 }
})()
