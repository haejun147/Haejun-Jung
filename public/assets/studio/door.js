// A flush walnut door set into the brick beside the bookcase.
window.galleryEntrance=function({T,scene,back,texture,wood,brass,images,hit}){
 const portal=hit(new T.Group(),'entrance')
 portal.name='Gallery entrance'
 portal.position.set(1.563,0,back+.025)
 scene.add(portal)
 return window.walnutDoor({T,portal,texture,wood,brass,viewImage:images.foyer.image,grain:images.grain.image})
}
// Keep the leaf independent of each room's static batches so it can pivot.
window.walnutDoor=function({T,portal,texture,wood,brass,viewImage,grain,width=.816,h=2.016,ajar=.105}){
 const half=width/2
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 const plain=(color,map=null)=>new T.MeshBasicMaterial({color,map})
 const dark=plain(0x120c09),edge=wood.clone(),jamb=wood.clone()
 edge.color.set(0x715042);jamb.color.set(0x614535)
 function mesh(parent,g,m,x,y,z){
   const o=new T.Mesh(g,m)
   o.position.set(x,y,z);parent.add(o)
   return o
 }
 function bar(parent,x,y,z,w,a,d,m){
   const o=mesh(parent,cube,m,x,y,z)
   o.scale.set(w,a,d);return o
 }
 function pane(p,x,y,z,w,a,m){
   const o=mesh(p,plane,m,x,y,z)
   o.scale.set(w,a,1);return o
 }
 // Only the narrow gap reveals the room on the far side.
 const view=texture(360,864,(c,w,a)=>{
   if(viewImage){
     const sw=viewImage.height*w/a
     c.drawImage(viewImage,(viewImage.width-sw)*.5,0,sw,viewImage.height,0,0,w,a)
   }else{
     c.fillStyle='#22170e';c.fillRect(0,0,w,a)
   }
   const shadow=c.createLinearGradient(0,0,w,0)
   shadow.addColorStop(0,'#2b180c8c');shadow.addColorStop(.09,'#170d070a')
   shadow.addColorStop(.74,'#160b0900');shadow.addColorStop(1,'#20110bbb')
   c.fillStyle=shadow;c.fillRect(0,0,w,a)
 })
 bar(portal,0,(h+.045)/2,.008,width+.104,h+.045,.051,dark)
 pane(portal,0,h/2,.036,width+.003,h,plain(0xffeee0,view))
 for(const side of [-1,1]){
   bar(portal,side*(half+.023),h/2,.038,.044,h,.092,jamb)
   bar(portal,side*(half+.003),h/2,.052,.009,h,.056,dark)
 }
 bar(portal,0,h+.021,.038,width+.09,.042,.092,jamb)
 bar(portal,0,.012,.069,width,.024,.118,jamb)
 // The gallery's walnut is already vertical. Turn the study's atlas to match.
 const veneer=grain?texture(512,1280,(c,w,a)=>{
   const src=grain
   c.save();c.translate(w,0);c.rotate(Math.PI/2)
   c.drawImage(src,0,src.height*.074,src.width,src.height*.205,0,0,a,w/2)
   c.translate(0,w);c.scale(1,-1)
   c.drawImage(src,0,src.height*.08,src.width,src.height*.205,0,0,a,w/2)
   c.restore()
   const across=c.createLinearGradient(0,0,w,0)
   across.addColorStop(0,'#100a0655');across.addColorStop(.02,'#32180900')
   across.addColorStop(.7,'#21130d0a');across.addColorStop(1,'#10090488')
   c.fillStyle=across;c.fillRect(0,0,w,a)
   const along=c.createLinearGradient(0,0,0,a)
   along.addColorStop(0,'#10070177');along.addColorStop(.07,'#0e060009')
   along.addColorStop(.6,'#200f0400');along.addColorStop(1,'#1407016a')
   c.fillStyle=along;c.fillRect(0,0,w,a)
 }):wood.map
 const slab=new T.MeshStandardMaterial({map:veneer,color:grain?0xa09086:0x925c42,roughness:.62})
 const hinge=new T.Group(),leaf=new T.Group()
 hinge.position.set(half-.006,0,.081)
 portal.add(hinge)
 leaf.position.x=-(half-.006);hinge.add(leaf)
 bar(leaf,0,h/2+.008,0,width-.014,h-.032,.053,edge)
 pane(leaf,0,h/2+.008,.027,width-.018,h-.036,slab)
 // A thumb-sized backplate and a single brushed brass lever.
 const handle=new T.MeshStandardMaterial({color:0xe2b77d,metalness:.58,roughness:.3})
 const latch=new T.Group();latch.position.set(-half+.082,1.03,.027);leaf.add(latch)
 function pin(y,z,r,len,m){
   const p=mesh(latch,new T.CylinderGeometry(r,r,len,24),m,0,y,z)
   p.rotation.x=Math.PI/2;return p
 }
 pin(0,.005,.036,.01,dark)
 pin(0,.013,.031,.011,brass)
 pin(0,.044,.013,.058,handle)
 const lever=mesh(latch,new T.CylinderGeometry(.012,.011,.143,24),handle,.056,0,.07)
 lever.rotation.z=Math.PI/2
 pin(-.083,.004,.014,.007,brass)
 pin(-.083,.009,.006,.003,dark)
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 let amount=0,goal=0
 function apply(){
   hinge.rotation.y=ajar+.51*amount
   latch.rotation.z=-.27*Math.max(0,amount-1)
   hinge.updateMatrixWorld(true)
 }
 apply()
 return {
   aim(value){goal=value},
   reset(){
     goal=0
     if(!amount)return false
     amount=0;apply()
     return true
   },
   update(dt){
     if(goal===amount)return false
     const step=1-Math.exp(-Math.max(.01,dt)*9.4)
     amount+=(goal-amount)*step
     if(still.matches||Math.abs(goal-amount)<.003)amount=goal
     apply()
     return true
   }
 }
}
