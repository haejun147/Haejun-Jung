// Objects face +Z. Coordinates are in metres, with both origins on the floor.
window.museumObjects=function(T,scene,materials){
  const sculpture=new T.Group(),bench=new T.Group()
  sculpture.name='Bronze and limestone'
  bench.name='Oak bench'
  scene.add(sculpture,bench)
  const v=(...args)=>new T.Vector3(...args)
  const {stone,oak,dark,brass}=materials
  function add(parent,geometry,material,x=0,y=0,z=0){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }

  // Sweep between two independently drawn contours. The lip curls through
  // the aperture as the outer shoulder rolls towards the visitor.
  const outer=[
    [-.08,0,0],[.20,.055,-.02],[.39,.25,.07],[.40,.53,.18],
    [.35,.79,.10],[.445,1.065,-.045],[.50,1.32,-.13],[.383,1.45,-.10],
    [.128,1.40,.04],[-.20,1.19,.17],[-.395,.982,.145],[-.43,.78,.04],
    [-.395,.615,-.115],[-.515,.40,-.19],[-.475,.20,-.105],[-.302,.062,-.02]
  ]
  const inner=[
    [-.10,.30,.075],[.046,.351,-.065],[.139,.476,-.18],[.15,.628,-.175],
    [.16,.82,-.051],[.268,1.069,.078],[.312,1.201,.142],[.261,1.24,.122],
    [.137,1.163,.056],[.018,1.044,-.046],[-.051,.912,-.121],[-.076,.781,-.126],
    [-.136,.659,-.036],[-.208,.553,.12],[-.232,.433,.175],[-.193,.342,.145]
  ]
  const curve=points=>new T.CatmullRomCurve3(points.map(p=>v(...p)),true,'catmullrom',.48)
  const outside=curve(outer),inside=curve(inner)
  const depth=curve([.14,.177,.164,.131,.118,.10,.089,.077,.092,.135,.16,.17,.156,.121,.113,.126].map(r=>[r,0,0]))
  const sections=160,sides=44,vertices=[],colors=[],indices=[]
  const aged=new T.Color(0x503b29),patina=new T.Color(0x244038),burnished=new T.Color(0xd09b5e)
  for(let i=0;i<sections;i++){
    const u=i/sections,a=outside.getPoint(u),b=inside.getPoint(u),r=depth.getPoint(u).x
    const phase=2*Math.PI*u
    for(let j=0;j<sides;j++){
      const t=2*Math.PI*j/sides,c=Math.cos(t),s=Math.sin(t)
      const point=b.clone().lerp(a,.5+.5*c)
      point.z+=s*r*(1+.21*c*Math.cos(phase*3))
      vertices.push(point.x,point.y,point.z)
      const p=.5+.27*Math.sin(phase*3+t)+.16*Math.cos(phase*5-2*t)+.06*Math.cos(phase*13+t*4)
      const lip=Math.exp(-34*(1+Math.cos(t-.11*Math.sin(phase*3))))
      const edge=Math.exp(-13*(1-c))
      const shade=aged.clone().lerp(patina,p*.87).lerp(burnished,.81*lip+.31*edge)
      shade.multiplyScalar(.95+.16*Math.sin(t*3+phase*4)+.046*Math.cos(17*t+11*phase))
      colors.push(shade.r,shade.g,shade.b)
      const next=(i+1)%sections,after=(j+1)%sides
      const k=i*sides+j,l=next*sides+j,m=next*sides+after,n=i*sides+after
      indices.push(k,l,m,k,m,n)
    }
  }
  const form=new T.BufferGeometry()
  form.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  form.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  form.setIndex(indices)
  form.computeVertexNormals()
  const bronze=new T.MeshStandardMaterial({vertexColors:true,metalness:.76,roughness:.29,envMapIntensity:1.15})
  add(sculpture,form,bronze,0,.899)

  // Concentrate the bevel segments at the perimeter. Keep long slats in a single draw.
  function easedBox(w,h,d,r){
    const shape=new T.BoxGeometry(w,h,d,5,5,5)
    const {position,normal,uv}=shape.attributes
    const size=v(w,h,d),core=size.clone().multiplyScalar(.5).subScalar(r)
    const p=v(),n=v()
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i)
      for(const axis of ['x','y','z']){
        const s=Math.sign(p[axis])
        const f=Math.round(Math.abs(p[axis])*5/size[axis]-.5)
        n[axis]=s*f
        p[axis]=s*core[axis]
      }
      n.normalize()
      p.addScaledVector(n,r)
      position.setXYZ(i,p.x,p.y,p.z)
      normal.setXYZ(i,n.x,n.y,n.z)
      const face=Math.floor(i/36)
      if(face<2)uv.setXY(i,.5+(face?1:-1)*p.z/d,.5+p.y/h)
      else if(face<4)uv.setXY(i,.5+p.x/w,.5+(face===2?-1:1)*p.z/d)
      else uv.setXY(i,.5+(face===4?1:-1)*p.x/w,.5+p.y/h)
    }
    return shape
  }
  function batch(parent,shape,material,places){
    const inst=new T.InstancedMesh(shape,material,places.length)
    const matrix=new T.Matrix4()
    places.forEach(([x,y,z],i)=>inst.setMatrixAt(i,matrix.makeTranslation(x,y,z)))
    parent.add(inst)
    return inst
  }
  add(sculpture,easedBox(.822,.041,.746,.004),dark,0,.0205)
  add(sculpture,easedBox(.904,.839,.822,.004),stone,0,.4605)
  add(sculpture,easedBox(.34,.019,.214,.005),brass,-.077,.8895)
  const slats=batch(bench,easedBox(2.65,.053,.054,.005),oak,
    Array.from({length:9},(_,i)=>[0,.4135,(i-4)*.062]))
  for(let i=0;i<slats.count;i++)slats.setColorAt(i,new T.Color().setScalar(.88+.11*Math.sin(i*9.3)))
  const ends=[-.93,.93]
  batch(bench,easedBox(.071,.044,.486,.003),dark,ends.map(x=>[x,.365,0]))
  batch(bench,easedBox(.071,.318,.034,.003),dark,ends.flatMap(x=>[-.218,.218].map(z=>[x,.184,z])))
  batch(bench,easedBox(.071,.025,.47,.003),dark,ends.map(x=>[x,.0125,0]))
  batch(bench,easedBox(2.266,.031,.028,.002),dark,[-.132,.132].map(z=>[0,.366,z]))

  // Soft, baked contact silhouettes. The transparent planes never intercept clicks.
  function shade(parent,x,y,w,d,regions){
    const c=document.createElement('canvas')
    c.width=384;c.height=Math.round(384*d/w)
    const ctx=c.getContext('2d')
    ctx.translate(c.width/2,c.height/2)
    ctx.scale(c.width/w,c.height/d)
    for(const [cx,cz,width,depth,opacity,softness] of regions){
      ctx.filter='blur('+softness*c.width/w+'px)'
      ctx.fillStyle='rgba(29,17,9,'+opacity+')'
      ctx.fillRect(cx-width/2,cz-depth/2,width,depth)
    }
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    const shadow=add(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    }),x,y)
    shadow.rotation.x=-Math.PI/2
    shadow.raycast=()=>{}
  }
  shade(sculpture,0,.006,2.5,2.3,[[.09,-.045,1.04,.90,.33,.197],[0,0,.94,.86,.66,.048]])
  shade(sculpture,-.072,.882,.706,.618,[[.028,-.03,.39,.247,.33,.048],[0,0,.345,.216,.53,.012]])
  shade(bench,0,.006,3.75,1.8,[[.07,-.02,2.62,.58,.33,.15],...ends.flatMap(x=>[
    [x,0,.13,.54,.38,.056],[x,0,.082,.47,.63,.012]
  ])])
  return {sculpture,bench}
}
