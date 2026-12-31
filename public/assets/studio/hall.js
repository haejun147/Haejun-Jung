// Two galleries in metres. The arch is an opening in the masonry, not a portal.
window.buildHall=function(T,scene,atlas,prints,studyImage,skyImage){
 const PI=Math.PI,H=4.55,R=1.74,spring=2.10,D=10.8,L=D/2
 const stops=[],cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 function add(p,geo,mat,x=0,y=0,z=0){
   const m=new T.Mesh(geo,mat)
   m.position.set(x,y,z);p.add(m)
   return m
 }
 function group(p,x,y,z,angle=0){
   const g=new T.Group()
   g.position.set(x,y,z);g.rotation.y=angle;p.add(g)
   return g
 }
 function box(p,x,y,z,w,h,d,mat){
   const m=add(p,cube,mat,x,y,z);m.scale.set(w,h,d);return m
 }
 function sheet(p,x,y,z,w,h,mat){
   const m=add(p,plane,mat,x,y,z);m.scale.set(w,h,1);return m
 }
 function paint(w,h,fn){
   const c=document.createElement('canvas');c.width=w;c.height=h
   fn(c.getContext('2d'),w,h)
   const tex=new T.CanvasTexture(c)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   return tex
 }
 function crop(i){
   const t=paint(620,620,(c,w,h)=>{
     const n=atlas.width/2
     c.drawImage(atlas,n*(i%2)+3,Math.floor(i/2)*n+3,n-6,n-6,0,0,w,h)
   })
   t.wrapS=t.wrapT=T.MirroredRepeatWrapping
   return t
 }
 const plaster=crop(0),limestone=crop(1),walnut=crop(2),aggregate=crop(3)
 const basic=(color,map,extra)=>new T.MeshBasicMaterial({color,map:map||null,...extra})
 const standard=(color,map,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,map:map||null,roughness,metalness})
 const dark=standard(0x241e1b),brass=standard(0xc89e64,null,.37,.72),stone=standard(0xe6e0d8,limestone)
 const oak=standard(0x9b6b4d,walnut,.42)
 const metal=basic(0x2d2824),trim=basic(0x84694b),lip=basic(0xcdbba2),white=basic(0xfff6e3)
 const track=standard(0x554a40,null,.47,.42)
 const env=paint(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   ;[[0,'#f8fafb'],[.34,'#b9b3a9'],[.42,'#8e7d6c'],[.62,'#4d402e'],[1,'#ac947a']].forEach(([t,s])=>g.addColorStop(t,s))
   c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#211e1c';c.fillRect(322,54,74,97);c.fillRect(35,66,18,76)
   for(let i=0;i<4;i++){
     c.fillStyle='#fff9e9';c.fillRect(126+20*i,29,18,89);c.fillRect(421+14*i,20,11,45)
   }
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 const sun=new T.DirectionalLight(0xfff6e8,2.1)
 sun.position.set(-4,6,2)
 scene.add(new T.HemisphereLight(0xfff3dd,0xc2a184,1.55),sun)
 const {sculpture,bench}=window.museumObjects(T,scene,{dark,brass,stone,oak})
 sculpture.position.set(-2.78,0,3.62);sculpture.rotation.y=.32
 bench.position.set(2.81,0,4.1);bench.rotation.y=-1.54
 const second=bench.clone()
 second.position.set(-1.35,0,-5.8);second.rotation.y=.14
 scene.add(second)
 // Project the bronze's outline onto the stone once. Blur the projection for the
 // large skylight, leaving the sharper contact shadows directly under the base.
 function windowShadow(){
   const mask=document.createElement('canvas')
   mask.width=mask.height=512
   const ctx=mask.getContext('2d'),point=new T.Vector3()
   sculpture.updateMatrixWorld(true)
   sculpture.traverse(m=>{
     if(!m.isMesh||m.material.transparent)return
     const {index,attributes}=m.geometry,xy=[]
     for(let i=0;i<attributes.position.count;i++){
       point.fromBufferAttribute(attributes.position,i).applyMatrix4(m.matrixWorld)
       xy.push([256+128*(point.x-sculpture.position.x-.58*point.y+.65),
                256+128*(point.z-sculpture.position.z-.34*point.y+.45)])
     }
     ctx.beginPath()
     // Keep only one winding so the two sides of a solid don't cancel.
     for(let i=0;i<index.count;i+=3){
       const a=xy[index.getX(i)],b=xy[index.getX(i+1)],c=xy[index.getX(i+2)]
       if((b[0]-a[0])*(c[1]-a[1])<=(b[1]-a[1])*(c[0]-a[0]))continue
       ctx.moveTo(...a)
       ctx.lineTo(...b)
       ctx.lineTo(...c)
       ctx.closePath()
     }
     ctx.fillStyle='#251707'
     ctx.fill()
   })
   const map=paint(512,512,c=>{c.filter='blur(10px)';c.drawImage(mask,0,0)})
   const s=sheet(scene,sculpture.position.x-.65,.003,sculpture.position.z-.45,4,4,
     basic(0xffffff,map,{transparent:true,depthWrite:false,opacity:.3}))
   s.rotation.x=-PI/2;s.raycast=()=>{}
 }
 windowShadow()
 const walls=[basic(0xffffff,plaster,{vertexColors:true}),basic(0xffffff,limestone,{vertexColors:true})]
 const column=standard(0xcbbbb1,limestone),archInside=standard(0xcdbfaa,limestone)
 const cornice=[basic(0xc8bcab,limestone),basic(0x524031,walnut)]
 const oculus=basic(0xfff8e7),wood=basic(0x604535,walnut)
 const shade=(x,y)=>Math.exp(-x*x-y*y)

 // Compute light falloff once on the wall mesh. Each frame has its own pool of light.
 function wall(x,z,angle,width,bays,night,bridge=false,inscription=false){
   const root=group(scene,x,0,z,angle)
   const nx=Math.ceil(width*17),ny=bridge?12:60
   const geo=new T.PlaneGeometry(width,H,nx,ny)
   const {position,uv}=geo.attributes,colors=[]
   const tint=new T.Color(night?0x2d3f3e:0xfffbf6)
   for(let i=0;i<position.count;i++){
     const u=position.getX(i),v=uv.getY(i)
     const base=bridge?spring+Math.sqrt(Math.max(0,R*R-u*u)):0
     const y=base+(H-base)*v
     position.setY(i,y)
     uv.setXY(i,(u+6)/2.83,y/2.83)
     const edge=width/2-Math.abs(u)
     const side=bridge?1-.23*Math.exp(-(y-base)*13):1-.44*Math.exp(-edge*2.3)
     const ao=(1-.46*Math.exp(-y*2)-.42*Math.exp(-(H-y)*2.8))*side
     let glow=0
     for(const [cx] of bays){
       const delta=u-cx,spread=.46+(H-y)*.26
       glow+=shade(delta/spread,(y-2.35)/1.49)*Math.min(1,Math.max(0,(3.99-y)*1.9))
     }
     if(inscription)glow+=.7*shade(u/1.8,(y-2.1)/1.7)
     const wash=(night?.56: .43+.22*y/H+.056*Math.sin(u+.4))*ao
     const bulb=night?.162:.64
     const rim=.32*shade(0,(H-y-.115)/.12)+.055*shade(0,(H-y-.115)/.38)
     const light=glow*bulb+rim
     colors.push(tint.r*wash+light,tint.g*wash+light*.79,tint.b*wash+light*.52)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   add(root,geo,walls[bridge?1:0])
   if(!bridge){
     box(root,0,.049,.014,width,.098,.028,cornice[+night])
     box(root,0,.104,.005,width,.012,.01,metal)
   }
   box(root,0,H-.078,.057,width,.085,.114,cornice[+night])
   box(root,0,H-.109,.118,width,.009,.014,oculus)
   box(root,0,H-.017,.078,width,.035,.156,metal)
   for(const [cx,num,size] of bays)frame(root,cx,num,size,night)
   return root
 }
 const frameWood=standard(0x513421,walnut,.38)
 const paper=[basic(0xf7f2e8),basic(0xebe4d6)]
 const mount=basic(0xb4a28a),shadows=new Map()
 function shadeBehind(w,h){
   const key=Math.round(100*w/h)
   if(!shadows.has(key)){
     const t=paint(256,256,(c)=>{
       for(const [r,y,opacity] of [[10,26,.4],[3,23,.42],[1,21,.28]]){
         c.filter='blur('+r+'px)';c.fillStyle='rgba(38,20,5,'+opacity+')';c.fillRect(21,y,214,214)
       }
     })
     shadows.set(key,basic(0xffffff,t,{transparent:true,depthWrite:false}))
   }
   return shadows.get(key)
 }
 const pools=new T.CylinderGeometry(.065,.065,.215,24)
 const spot=new T.CylinderGeometry(.052,.052,.009,24)
 function frame(root,x,num,size=1,night=false){
   const i=num-1,p=group(root,x,1.64,0),t=prints[i],ratio=t.image.width/t.image.height
   const h=(ratio>1?1.29:1.69)*size,w=h*ratio,m=.115*size
   const W=w+2*m+.069,A=h+2*m+.069
   p.userData.photo=i
   const shadow=sheet(p,0,-.014,.002,W*1.2,A*1.2,shadeBehind(W,A))
   shadow.raycast=()=>{}
   box(p,0,0,.043,W,A,.082,night?frameWood:dark)
   sheet(p,0,0,.085,W-.048,A-.048,night?trim:wood)
   sheet(p,0,0,.086,W-.064,A-.064,paper[+night])
   sheet(p,0,.017,.087,w+.014,h+.015,mount)
   sheet(p,0,.016,.088,w,h,basic(night?0xfff7eb:0xfffdfb,t))
   const plaque=paint(256,138,(c)=>{
     c.fillStyle=night?'#282623':'#eee9de';c.fillRect(0,0,256,138)
     c.fillStyle=night?'#efe3ca':'#221d19';c.font='56px Georgia';c.fillText(String(num).padStart(2,'0'),16,64)
     c.font='21px Helvetica';c.fillText('Haejun Jung',18,111)
   })
   box(p,W/2+.186,-.46,.008,.21,.113,.015,night?metal:lip)
   sheet(p,W/2+.186,-.46,.016,.21,.113,basic(0xffffff,plaque))
   box(root,x,H-.086,.88,.038,.174,.038,track)
   const light=group(root,x,H-.224,.88)
   light.rotation.x=.48
   add(light,pools,track);add(light,spot,white,0,-.108)
   const point=new T.Vector3(x,0,0).applyAxisAngle(new T.Vector3(0,1,0),root.rotation.y).add(root.position)
   stops[i]={point,yaw:root.rotation.y,W,A}
 }
 // The hanging order is curated for each sight line. Numbers are stable asset ids.
 const a=(L+R)/2,d=L-R
 for(const sign of [1,-1]){
   const night=sign<0,turn=night?PI:0
   const prints=night?[12,15]:[17,8]
   ;[-1,1].forEach((s,j)=>wall(s*a,sign*.28,turn,d,[[0,prints[j],1.13]],night))
   wall(0,sign*.28,turn,2*R,[],night,true)
   wall(-L,sign*5.54,PI/2,D-.28,night?[[-2.47,10,1.12],[2.47,14,1.08]]:[[-3.28,9],[0,11,1.05],[2.84,3]],night)
   wall(L,sign*5.54,-PI/2,D-.28,night?[[-2.47,13,1.1],[2.47,4,1.08]]:[[-3.28,5],[0,16],[3.28,1]],night)
 }
 const back=wall(0,D,PI,D,[[-3.54,6],[3.54,7]],false,false,true)
 wall(0,-D,0,D,[[-3.55,2,1.18],[0,18,1.45],[3.55,19,1.1]],true)
 // A small wall label at eye level leaves the stone above the passage bare.
 const credit=paint(680,288,(c,w,h)=>{
   c.fillStyle='#eee9de';c.fillRect(0,0,w,h)
   c.fillStyle='#64594b';c.font='43px "Helvetica Neue", Arial, sans-serif'
   c.fillText('Photos by',51,96)
   c.fillStyle='#2a231e';c.font='94px Baskerville, Georgia, serif'
   c.fillText('Haejun Jung',47,212)
 })
 const label=group(scene,2.16,1.48,.28)
 sheet(label,0,-.006,.002,.66,.28,shadeBehind(.54,.229)).raycast=()=>{}
 box(label,0,0,.011,.54,.229,.021,lip)
 sheet(label,0,0,.022,.54,.229,basic(0xffffff,credit))
 // The wall opposite leads back to the study.
 const portal=group(back,0,0,.016)
 portal.name='Office entrance'
 portal.userData.study=true
 const door=window.walnutDoor({T,portal,texture:paint,wood:oak,brass,viewImage:studyImage,width:1.08,h:2.45,ajar:.2})
 const reveal=sheet(back,0,1.23,.004,1.42,3,shadeBehind(1.18,2.5))
 reveal.raycast=()=>{}
 const legend=paint(512,160,(c,w,h)=>{
   c.font='116px Baskerville, Georgia, serif'
   c.textAlign='center';c.fillStyle='#34251a'
   c.fillText('Office',w/2,h*.73)
 })
 sheet(portal,0,2.86,.002,1.04,.325,basic(0xffffff,legend,{transparent:true,depthWrite:false}))
 // Stone soffit with a pair of fine brass rebates lining the arch.
 const soffit=add(scene,new T.CylinderGeometry(R,R,.56,100,1,true,-PI/2,PI),archInside,0,spring)
 soffit.rotation.x=-PI/2;archInside.side=T.DoubleSide
 for(const s of [-1,1]){
   box(scene,s*(R+.006),spring/2,0,.012,spring,.56,archInside)
   for(const z of [-.24,.24])box(scene,s*(R-.005),spring/2,z,.014,spring,.018,trim)
 }
 for(const z of [-.24,.24])add(scene,new T.TorusGeometry(R,.011,8,90,PI),trim,0,spring,z)
 // The gallery on the far side is lined with fluted walnut. Light catches the
 // edges, leaving a dark reveal between each pair of fins.
 const flute=standard(0x765138,walnut,.41)
 for(const s of [-1,1]){
   const tall=H-.22
   const panel=group(scene,s*2.04,0,-D)
   box(panel,0,H/2,.021,.438,tall,.042,metal)
   for(let i=-4;i<=4;i++)box(panel,i*.047,H/2,.062,.028,tall,.09,flute)
   box(panel,-s*.216,H/2,.051,.009,tall,.102,brass)
   const bay=group(scene,s*L,0,-5.54,-s*PI/2)
   box(bay,0,H/2,.021,1.36,tall,.042,metal)
   for(let i=-14;i<=14;i++)box(bay,i*.047,H/2,.062,.028,tall,.09,flute)
   for(const x of [-.68,.68])box(bay,x,H/2,.047,.01,tall,.094,brass)
 }
 // Narrow recessed joints either side of the travertine.
 for(const s of [-1,1]){
   box(scene,s*(R+.018),(H+spring-.10)/2,.291,.017,H-spring-.13,.023,trim)
   box(scene,s*(R+.018),spring/2,.291,.017,spring,.023,trim)
 }
 // Each opening clips the same distant sky. Stereographic projection keeps
 // clouds fixed in world directions even in the floor's reflected camera.
 const sky=skyImage?new T.ShaderMaterial({
   uniforms:{
     clouds:{value:new T.Texture(skyImage)},
     fit:{value:new T.Vector2(Math.min(1,skyImage.height/skyImage.width),Math.min(1,skyImage.width/skyImage.height))}
   },
   vertexShader:`
     varying vec3 sight;
     void main(){
       vec4 world=modelMatrix*vec4(position,1.);
       sight=world.xyz-cameraPosition;
       gl_Position=projectionMatrix*viewMatrix*world;
     }`,
   fragmentShader:`
     varying vec3 sight;
     uniform sampler2D clouds;
     uniform vec2 fit;
     void main(){
       vec3 d=normalize(sight);
       vec2 coord=vec2(.428,.54)+fit*.62*vec2(d.x,-d.z)/(1.+d.y);
       gl_FragColor=texture2D(clouds,coord);
       #include <colorspace_fragment>
     }`
 }):basic(0xdce9ee)
 if(skyImage){
   // Gallery teardown collects shared texture resources from material.map.
   sky.map=sky.uniforms.clouds.value
   sky.map.wrapS=sky.map.wrapT=T.MirroredRepeatWrapping
   sky.map.colorSpace=T.SRGBColorSpace;sky.map.needsUpdate=true
 }
 for(const sign of [1,-1]){
   const night=sign<0,mid=sign*5.54
   const ceiling=basic(night?0x37302c:0xb4aba0,plaster)
   const ribs=night?flute:column
   for(const s of [-1,1]){
     box(scene,3.76*s,H+.075,mid,3.28,.15,10.56,ceiling)
     box(scene,0,H+.075,mid+4.23*s,4.24,.15,2.1,ceiling)
     box(scene,2.155*s,H+.24,mid,.095,.55,6.535,ribs)
     box(scene,0,H+.24,mid+3.22*s,4.21,.55,.095,ribs)
     box(scene,2.22*s,H-.032,mid,.066,.031,6.55,trim)
     box(scene,0,H-.032,mid+3.31*s,4.506,.031,.066,trim)
     box(scene,2.29*s,H-.013,mid,.086,.022,6.75,oculus)
     box(scene,0,H-.013,mid+3.39*s,4.65,.022,.089,oculus)
     box(scene,4.52*s,H-.04,mid,.035,.073,8.79,track)
     box(scene,0,H-.04,mid+4.38*s,9.0,.073,.035,track)
   }
   // Slim return flanges beneath the glazing bars are batched with the tracks.
   for(let i=-2;i<=2;i++){
     box(scene,0,H+.37,mid+i*1.06,4.3,.106,.039,ribs)
     box(scene,0,H+.312,mid+i*1.06,4.22,.011,.059,track)
   }
   for(let i=-1;i<=1;i++){
     box(scene,i*1.06,H+.365,mid,.04,.13,6.42,ribs)
     box(scene,i*1.06,H+.295,mid,.06,.011,6.39,track)
   }
   const panel=sheet(scene,0,H+.475,mid,4.36,6.52,sky)
   panel.rotation.x=PI/2
   panel.raycast=()=>{}
 }
 scene.updateMatrixWorld(true)
 // Batch repeating joinery. Keep the source instances for frame picking.
 const batches=new Map()
 scene.traverse(o=>{
   if(!o.isMesh||o.geometry!==cube)return
   if(!batches.has(o.material))batches.set(o.material,[])
   batches.get(o.material).push(o)
 })
 for(const [m,items] of batches)if(items.length>2){
   const mesh=new T.InstancedMesh(cube,m,items.length)
   mesh.userData.instances=items
   items.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrixWorld);o.visible=false})
   scene.add(mesh)
 }
 const floor=window.hallFloor(T,scene,aggregate,walnut)
 scene.updateMatrixWorld(true)
 scene.matrixWorldAutoUpdate=false
 const targets=[]
 scene.traverseVisible(o=>{if(o.isMesh)targets.push(o)})
 const obstacles=[sculpture,bench,second].map(o=>({
   x:o.position.x,z:o.position.z,c:Math.cos(o.rotation.y),s:Math.sin(o.rotation.y),
   a:o===sculpture?.75:1.57,b:o===sculpture?.71:.56
 }))
 function canStand(x,z){
   if(Math.abs(x)>L-.35||Math.abs(z)>D-.35||(Math.abs(z)<.65&&Math.abs(x)>R-.32))return false
   // Reserve the swing and enough clearance for the visitor's near plane.
   if(Math.abs(x)<.84&&z>D-1.41)return false
   for(const ob of obstacles){
     const u=x-ob.x,v=z-ob.z
     if(Math.abs(u*ob.c-v*ob.s)<ob.a&&Math.abs(u*ob.s+v*ob.c)<ob.b)return false
   }
   return true
 }
 function view(i,camera){
   const {point,yaw,W,A}=stops[i]
   const t=Math.tan(camera.fov*PI/360)
   const distance=Math.max(2.15,Math.max(W/camera.aspect,A)*.68/t)
   const result={x:0,z:0,yaw,pitch:0}
   for(let dd=distance;dd<10;dd+=.075){
     result.x=point.x+Math.sin(yaw)*dd;result.z=point.z+Math.cos(yaw)*dd
     if(canStand(result.x,result.z)){result.pitch=Math.atan(.08/dd);return result}
   }
   return null
 }
 return {floor,canStand,view,targets,door}
}
