export function piano({T,scene,box,wood,texture,hit}){
  const root=hit(new T.Group(),'jazz')
  root.position.set(-.81,0,-2.80)
  scene.add(root)
  const graphite=new T.MeshStandardMaterial({color:0x34363b,roughness:.36,metalness:.3})
  const black=new T.MeshStandardMaterial({color:0x101114,roughness:.26})
  const ivory=new T.MeshStandardMaterial({color:0xfff9ea,roughness:.34})
  const steel=new T.MeshStandardMaterial({color:0xb5b2ac,metalness:.72,roughness:.31})
  const led=new T.MeshBasicMaterial({color:0xffb75e})
  const block=(x,y,z,w,h,d,m=graphite)=>box(x,y,z,w,h,d,m,root)
  // Stage piano. Recess the keyboard in the chassis between two walnut cheeks.
  block(0,.786,.415,2.19,.12,.65)
  block(0,.877,.262,2.13,.116,.303)
  block(0,.84,.565,2.04,.027,.337,black)
  block(0,.905,.415,2,.012,.008,0x9f342b)
  block(0,.935,.26,1.64,.006,.27,black)
  block(0,.929,.267,.63,.018,.108,steel)
  block(0,.948,.318,.66,.023,.017)
  block(0,1.08,.259,.54,.303,.015,black).rotation.x=-.24
  for(const side of [-1,1]){
    block(1.046*side,.842,.415,.11,.21,.654,wood)
    block(.964*side,.705,.416,.042,.054,.59,black)
    block(.964*side,.033,.416,.042,.046,.59,black)
    for(const z of [.14,.692])block(.964*side,.361,z,.042,.64,.038,black)
    for(let i=0;i<4;i++){
      const dial=new T.Mesh(new T.CylinderGeometry(.02,.021,.028,20),steel)
      dial.position.set((.47+i*.081)*side,.951,.29)
      root.add(dial)
      block((.47+i*.081)*side,.94,.347,.022,.004,.007,i?steel:led)
    }
  }
  block(0,.46,.141,1.92,.076,.035)
  block(0,.072,.16,1.92,.086,.093,black)
  for(const x of [-.09,0,.09])block(x,.079,.28,.046,.023,.175,steel).rotation.x=.16
  const step=1.966/52
  for(let i=0;i<52;i++){
    const x=(i-25.5)*step
    block(x,.878,.565,step-.0018,.053,.322,ivory)
    if(i<51 && ![1,4].includes(i%7))block(x+step/2,.919,.504,.022,.045,.197,black)
  }
  const score=texture(1024,676,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,w,0)
    for(const [position,col] of [[0,'#d7c095'],[.34,'#fff5d7'],[.5,'#a6906e'],[.66,'#fff5d7'],[1,'#d7c095']])bg.addColorStop(position,col)
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=c.strokeStyle='#302519';c.font='bold 32px Arial';c.textAlign='center'
    c.fillText('Boston, After Rain',256,55)
    c.font='16px Georgia';c.fillText('II',769,42)
    for(let p=0;p<2;p++)for(let j=0;j<8;j++){
      const x=512*p+43,y=98+j*69
      for(let k=0;k<5;k++)c.fillRect(x,y+6*k,423,1.4)
      for(let k=0;k<5;k++)c.fillRect(x+k*106,y,1.5,j%2?24:93)
      for(let n=0;n<16;n++){
        const px=x+15+26.5*n,py=y+12+Math.round(Math.sin(n*1.3+j*5+p)*5)*3
        c.beginPath();c.ellipse(px,py,5,3,-.36,0,Math.PI*2);c.fill()
        c.fillRect(px+4,py-22,1.4,22)
        if(n%4===0)c.fillRect(px+4,py-22,28,4)
      }
    }
  })
  const sheet=new T.MeshStandardMaterial({map:score,side:T.DoubleSide,roughness:1})
  const page=new T.Mesh(new T.PlaneGeometry(.56,.37),sheet)
  page.position.set(0,1.13,.272);page.rotation.x=-.24;root.add(page)
  // Floating cushion with a pair of steel sled legs.
  const z=1.17
  for(const x of [-.285,.285]){
    for(const dz of [-.146,.146])block(x,.257,z+dz,.027,.48,.027,black)
    block(x,.023,z,.027,.027,.319,black)
  }
  block(0,.493,z,.69,.041,.367,wood)
  const cushion=new T.Mesh(new T.BoxGeometry(.707,.076,.381,18,6,12),black)
  const coords=cushion.geometry.attributes.position
  const v=new T.Vector3(),inner=new T.Vector3(.322,.008,.16)
  for(let i=0;i<coords.count;i++){
    v.fromBufferAttribute(coords,i)
    const core=v.clone().clamp(inner.clone().negate(),inner)
    v.sub(core).setLength(.03).add(core)
    coords.setXYZ(i,v.x,v.y,v.z)
  }
  cushion.geometry.computeVertexNormals()
  cushion.position.set(0,.55,z)
  cushion.castShadow=cushion.receiveShadow=true
  root.add(cushion)
  // Preserve the parent hit target while batching the keys and repeated trim.
  const batches=new Map()
  for(const obj of root.children){
    if(obj===cushion || obj.geometry?.type!=='BoxGeometry')continue
    if(!batches.has(obj.material))batches.set(obj.material,[])
    batches.get(obj.material).push(obj)
  }
  for(const [mat,objects] of batches){
    if(objects.length<2)continue
    const batch=new T.InstancedMesh(objects[0].geometry,mat,objects.length)
    objects.forEach((obj,i)=>{obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);root.remove(obj)})
    batch.castShadow=batch.receiveShadow=true
    root.add(batch)
  }
}
