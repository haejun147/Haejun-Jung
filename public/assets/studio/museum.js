(()=>{
 let pending
 function galleryAssets(){
   if(!pending)pending=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.fetchPriority='low'
     script.src='/assets/studio/stones.js'
     script.onload=()=>resolve(window.HALL_ASSETS)
     script.onerror=()=>{pending=null;reject(Error('Unable to load the exhibition'))}
     document.head.append(script)
   })
   return pending
 }
 const decode=async src=>{
   const im=new Image()
   im.fetchPriority='low'
   im.src=src;await im.decode()
   return im
 }
 const photoPath=n=>'/assets/homepage/gallery/'+String(n).padStart(2,'0')
 const preview=(assets,n)=>loadStudyPrint(n,assets['p'+n])
   .catch(()=>decode(photoPath(n)+'-large.jpg')).catch(()=>null)
 // Only the prints visible from the door need to be decoded for entry.
 const first=[17,8,18,3,5,2,19]
 let ready
 window.prepareGallery=function(){
   if(!ready)ready=galleryAssets().then(assets=>Promise.all([
     decode(assets.atlas),decode(assets.study).catch(()=>null),decode(assets.sky).catch(()=>null),
     ...first.map(n=>preview(assets,n))
   ])).catch(error=>{ready=null;throw error})
   return ready
 }
 function paper(n){
   // Reserve the correct aspect for prints still arriving in the other rooms.
   const canvas=document.createElement('canvas')
   ;[canvas.width,canvas.height]=[6,11,16,18].includes(n)?[4,3]:[2,4].includes(n)?[9,16]:[3,4]
   const pen=canvas.getContext('2d')
   pen.fillStyle='#e6e1d7'
   pen.fillRect(0,0,canvas.width,canvas.height)
   return canvas
 }
 window.mountMuseum=async function(dialog,photos,initial,fallback){
   const body=dialog.querySelector('.s-body')
   const study=document.createElement('button')
   study.className='museum-study'
   study.type='button'
   study.textContent='Office'
   study.setAttribute('aria-label','Return to Office')
   study.onclick=()=>dialog.close()
   const saved=window.roomCache.take('gallery')
   const world=saved||{canvas:document.createElement('canvas')}
   const {canvas}=world
   canvas.className='museum-world'
   canvas.setAttribute('aria-label','Photography galleries')
   dialog.classList.add('is-museum')
   body.append(canvas)
   if(initial==null&&!saved)body.classList.add('museum-entry')
   const controller=new AbortController()
   let ui,visitor,observer,frame
   function destroy(failed=false){
     controller.abort();observer?.disconnect()
     cancelAnimationFrame(frame)
     ui?.destroy();visitor?.destroy()
     canvas.remove()
     if(world.renderer){
       if(failed)window.roomCache.dispose(world)
       else window.roomCache.save('gallery',world)
     }
   }
   dialog.addEventListener('close',()=>destroy(),{once:true,signal:controller.signal})
   function flat(){
     if(!dialog.open||controller.signal.aborted)return
     destroy(true)
     body.classList.remove('museum-entry')
     dialog.classList.remove('is-museum')
     dialog.querySelector('.s-top').prepend(study)
     fallback()
   }
   try{
     const T=window.THREE
     if(!T||!window.WebGLRenderingContext)return flat()
     if(!saved){
       const [atlas,studyImage,skyImage,...images]=await window.prepareGallery()
       if(!dialog.open)return
       const focus=Number.isInteger(initial)&&photos[initial]?await preview(window.HALL_ASSETS,initial+1):null
       if(!dialog.open)return
       const scene=world.scene=new T.Scene()
       world.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
       scene.background=new T.Color(0x231f1b)
       const prints=world.prints=photos.map((_,i)=>{
         const im=(i===initial&&focus)||images[first.indexOf(i+1)]
         const map=new T.Texture(im||paper(i+1))
         map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true
         return map
       })
       world.hall=window.buildHall(T,scene,atlas,prints,studyImage,skyImage)
     }
     const {scene,renderer,hall,prints}=world
     canvas.addEventListener('webglcontextlost',flat,{signal:controller.signal})
     const camera=new T.PerspectiveCamera(56,1,.115,32)
     camera.position.y=1.56
     camera.rotation.order='YXZ'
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
     let width,height
     function resize(){
       const w=body.clientWidth,h=body.clientHeight
       if(!w||!h||w===width&&h===height)return
       width=w;height=h
       const scale=Math.min(devicePixelRatio,2,Math.sqrt(2250000/(w*h)))
       const x=Math.round(w*scale),y=Math.round(h*scale)
       if(canvas.width!==x||canvas.height!==y)renderer.setSize(x,y,false)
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
     const urls=prints.map((t,i)=>t.image.src||photoPath(i+1)+'-grid.jpg')
     ui=window.museumUI(dialog,photos,urls,{study,visit,showRoom:n=>visitor.goTo(entrance(n)),stop:()=>visitor.stop()})
     visitor=window.museumVisitor({canvas,camera,render,hit,canStand:hall.canStand,inspect:ui.inspect,
       enabled:ui.enabled,door:hall.door,leave:()=>dialog.close()})
     if(Number.isInteger(initial)&&photos[initial])visit(initial,true)
     else visitor.goTo(entrance(1),true)
     canvas.classList.add('ready')
     canvas.tabIndex=-1
     canvas.focus({preventScroll:true})
     observer=new ResizeObserver(resize)
     observer.observe(body)
     prints.forEach((map,i)=>{
       if(map.image.src)return
       preview(window.HALL_ASSETS,i+1).then(image=>{
         if(!image||controller.signal.aborted||!dialog.open)return
         // Release the small placeholder's immutable GPU allocation first.
         map.dispose()
         map.image=image;map.needsUpdate=true;urls[i]=image.src
         if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})
       })
     })
   }catch(e){
     console.warn('Using the photographic collection view.',e)
     flat()
   }
 }
})()
