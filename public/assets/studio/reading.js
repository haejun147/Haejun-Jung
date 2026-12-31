// A compact listening corner against the rear gallery wall.
window.reading=function({T,scene,box,wood,brass,texture,light}){
  const chair=new T.Group()
  chair.position.set(2.35,0,3.58)
  chair.rotation.y=-Math.PI+.58
  scene.add(chair)
  let seed=307
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const matte=color=>new T.MeshStandardMaterial({color,roughness:.72})
  const steel=matte(0x292421),clay=matte(0xb1977d),soil=matte(0x28180e)
  function mesh(geometry,material,x,y,z,parent=scene){
    const item=new T.Mesh(geometry,material)
    item.position.set(x,y,z)
    item.castShadow=item.receiveShadow=!material.isMeshBasicMaterial
    parent.add(item)
    return item
  }
  const turned=(x,y,z,top,bottom,h,m,parent)=>mesh(new T.CylinderGeometry(top,bottom,h,36),m,x,y,z,parent)
  const grain=texture(256,256,c=>{
    const image=c.createImageData(256,256),pixels=image.data
    for(let i=0;i<pixels.length;i+=4){
      pixels[i]=pixels[i+1]=pixels[i+2]=194+random()*61
      pixels[i+3]=255
    }
    c.putImageData(image,0,0)
  })
  const hide=new T.MeshStandardMaterial({color:0xc06633,map:grain,bumpMap:grain,bumpScale:.0005,roughness:.48})
  // Rounded upholstery with a bulging centre and two shallow button pulls.
  function pad(x,y,z,w,h,d,r,tilt,tuft=false){
    const g=new T.BoxGeometry(w,h,d,28,24,10),p=g.attributes.position
    const edge=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=edge.clone().negate()
    const point=new T.Vector3(),core=new T.Vector3()
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i)
      core.copy(point).clamp(lo,edge)
      point.sub(core).normalize().multiplyScalar(r).add(core)
      const u=point.x*2/w,v=point.y*2/h,t=point.z*2/d
      if(tuft && t>0){
        point.z+=.039*t*(1-u*u)*(1-v*v)-.026*Math.exp(-85*((Math.abs(u)-.43)**2+v*v))*t
      }else if(!tuft && v>0)point.y+=.021*v*(1-u*u)*(1-t*t)
      p.setXYZ(i,point.x,point.y,point.z)
    }
    g.computeVertexNormals()
    const cushion=mesh(g,hide,x,y,z,chair)
    cushion.rotation.x=tilt
    return cushion
  }
  box(0,.305,0,.86,.075,.754,wood,chair)
  pad(0,.42,.07,.736,.17,.69,.079,-.085)
  const back=pad(0,.744,-.283,.755,.675,.202,.097,-.23,true)
  for(const side of [-1,1]){
    mesh(new T.SphereGeometry(.014,12,8),hide,.162*side,0,.107,back)
    pad(.413*side,.523,.005,.119,.375,.787,.056,-.07)
    for(const dir of [-1,1]){
      const leg=turned(.349*side,.146,.29*dir,.026,.015,.276,wood,chair)
      leg.rotation.set(-dir*.19,0,side*.18)
    }
  }
  // Pedestal table, two pocket editions and a brass-edged opal floor lamp.
  turned(1.55,.037,3.34,.148,.166,.038,steel)
  turned(1.55,.291,3.34,.019,.024,.49,steel)
  turned(1.55,.531,3.34,.244,.237,.033,wood)
  for(let i=0;i<2;i++){
    const book=new T.Group()
    book.position.set(1.545,.548+.036*i,3.34)
    book.rotation.y=i ? .17 : -.12
    scene.add(book)
    box(0,.018,0,.181,.029,.246,0xe5cc9d,book)
    for(const y of [.002,.034])box(0,y,0,.19,.004,.252,i?0xa8532e:0x223b39,book)
  }
  const x=1.19,z=3.89
  turned(x,.033,z,.149,.163,.041,steel)
  turned(x,.794,z,.012,.013,1.5,brass)
  turned(x,1.526,z,.079,.025,.123,brass)
  const glow=new T.MeshBasicMaterial({color:0xffdfac})
  mesh(new T.SphereGeometry(.162,32,22),glow,x,1.705,z)
  light(x+.1,1.59,z-.14,1.42,0xffb668,2.35)
  // Narrow leaves and tapering branches share two draw calls.
  const tree=new T.Group()
  tree.position.set(2.91,0,4.16)
  tree.scale.setScalar(.85)
  tree.rotation.y=Math.PI
  scene.add(tree)
  turned(0,.238,0,.23,.18,.451,clay,tree)
  turned(0,.449,0,.232,.232,.037,clay,tree)
  turned(0,.469,0,.212,.212,.009,soil,tree)
  const blade=new T.PlaneGeometry(1,1,2,6),p=blade.attributes.position
  for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i)+.5
    p.setXYZ(i,u*Math.sin(v*Math.PI)**.68,v,.18*Math.sin(v*Math.PI)-.15*Math.abs(u))
  }
  blade.computeVertexNormals()
  const leafy=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.57})
  const leaves=new T.InstancedMesh(blade,leafy,12*5*12)
  const stems=new T.InstancedMesh(new T.CylinderGeometry(.66,1,1,7),matte(0x624331),3+12*6)
  const obj=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color()
  let s=0,n=0
  function branch(a,b,width){
    const delta=b.clone().sub(a)
    obj.position.lerpVectors(a,b,.5)
    obj.scale.set(width,delta.length(),width)
    obj.quaternion.setFromUnitVectors(up,delta.normalize())
    obj.updateMatrix()
    stems.setMatrixAt(s++,obj.matrix)
  }
  const trunk=[new T.Vector3(0,.46,0),new T.Vector3(-.04,.95,.01),new T.Vector3(.04,1.43,0),new T.Vector3(.07,1.98,-.025)]
  for(let i=0;i<3;i++)branch(trunk[i],trunk[i+1],.039*.67**i)
  for(let i=0;i<12;i++){
    const angle=i*2.4,r=.26+random()*.19-i*.009
    const start=trunk[1+Math.floor(i/6)].clone().lerp(trunk[2+Math.floor(i/6)],(i%6)/6)
    const end=start.clone().add(new T.Vector3(r*Math.sin(angle),.36+random()*.26,r*.72*Math.cos(angle)))
    branch(start,end,.014)
    for(let j=0;j<5;j++){
      const a=angle+j*2.4,base=start.clone().lerp(end,.42+j*.14)
      const tip=base.clone().add(new T.Vector3(.159*Math.sin(a),.065+random()*.151,.088*Math.cos(a)))
      branch(base,tip,.0045)
      for(let k=0;k<12;k++){
        const length=.086+random()*.082
        obj.position.lerpVectors(base,tip,(k+1)/12)
        obj.rotation.set(0,a+k*2.4,.66+random()*1.39,'YXZ')
        obj.scale.set(.26*length,length,length)
        obj.updateMatrix()
        leaves.setMatrixAt(n,obj.matrix)
        leaves.setColorAt(n++,color.setHSL(.19+random()*.067,.30+random()*.19,.18+random()*.18))
      }
    }
  }
  stems.castShadow=leaves.castShadow=leaves.receiveShadow=true
  tree.add(stems,leaves)
  const herb=tree.clone()
  herb.position.set(-1.427,.753,-3.255)
  herb.scale.set(.305,.177,.3)
  herb.rotation.y=.2
  scene.add(herb)
}
