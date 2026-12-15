import {scatter} from './scatter.js'
export function desk({T,scene:room,box,wood,hit}) {
  const scene=new T.Group()
  scene.name='Writing desk'
  scene.scale.setScalar(.76)
  room.add(scene)
  const mat=(color,metalness=0,roughness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const brass=mat(0xd59b4d,.58,.28), edge=mat(0x512617),iron=mat(0x251c19,.4),leather=mat(0x302a26,.05,.46)
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  function put(parent,o,x,y,z){parent.add(o);o.position.set(x,y,z);return o}
  function group(x,y,z,parent=scene){return put(parent,new T.Group(),x,y,z)}
  function mesh(g,m,x,y,z,p=scene){
    const o=put(p,new T.Mesh(g,m),x,y,z)
    o.castShadow=o.receiveShadow=true
    return o
  }
  const round=(x,y,z,r,h,m,p)=>mesh(new T.CylinderGeometry(r,r,h,32),m,x,y,z,p)
  function ball(x,y,z,a,b,c,m,p){
    const o=mesh(new T.SphereGeometry(1,24,18),m,x,y,z,p);o.scale.set(a,b,c);return o
  }
  function curve(points,r,m,p){
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>v(...q))),24,r,8,false),m,0,0,0,p)
  }
  function paint(w,h,fn,lit=false){
    const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'))
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=16
    return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map})
  }
  function surface(x,y,z,w,d,m,p){
    const o=mesh(new T.PlaneGeometry(w,d),m,x,y,z,p);o.rotation.x=-Math.PI/2;o.castShadow=false;if(m===shade)o.raycast=()=>{};return o
  }
  // Keep planar faces and their UVs intact while rounding the outer edges.
  function bevel(x,y,z,w,h,d,r,m,p){
    const shape=new T.BoxGeometry(w,h,d,6,6,6)
    const {position,normal}=shape.attributes
    const limit=v(w/2-r,h/2-r,d/2-r),min=limit.clone().negate()
    for(let i=0;i<position.count;i++){
      const a=new T.Vector3().fromBufferAttribute(position,i)
      for(const k of ['x','y','z']) {
        const q=Math.round(3*a[k]/(limit[k]+r))
        a[k]=q?Math.sign(q)*(limit[k]+r*(Math.abs(q)-1)/2):0
      }
      const inner=a.clone().clamp(min,limit)
      const n=a.sub(inner).normalize()
      inner.addScaledVector(n,r)
      position.setXYZ(i,inner.x,inner.y,inner.z)
      normal.setXYZ(i,n.x,n.y,n.z)
      if(i>=98&&i<196)shape.attributes.uv.setXY(i,.5+inner.x/w,.5+(i<147?-1:1)*inner.z/d)
    }
    return mesh(shape,m,x,y,z,p)
  }
  function turned(profile,m,p){
    const points=profile.map(([r,h])=>new T.Vector2(r,h))
    return mesh(new T.LatheGeometry(points,48),m,0,0,0,p)
  }
  const aura=paint(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#ffffffff');grad.addColorStop(.25,'#ffffff62')
    grad.addColorStop(.55,'#ffffff19');grad.addColorStop(1,'#ffffff00')
    c.fillStyle=grad;c.fillRect(0,0,128,128)
  },true).map
  function glow(p,x,y,z,w,h,opacity){
    const o=put(p,new T.Sprite(new T.SpriteMaterial({map:aura,color:0xffbe6e,opacity,
      blending:T.AdditiveBlending,transparent:true,depthWrite:false})),x,y,z)
    o.scale.set(w,h,1);o.raycast=()=>{};return o
  }
  const shade=paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#130600ed');g.addColorStop(.55,'#13060099');g.addColorStop(1,'#13060000')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  },true)
  shade.transparent=true;shade.depthWrite=false
  surface(0,.014,0,4.7,2.6,shade)
  const walnut=wood.clone()
  walnut.roughness=.36
  walnut.bumpMap=paint(2048,1024,c=>{
    c.fillStyle='#777';c.fillRect(0,0,2048,1024)
    for(let i=1;i<=5500;i++){
      const x=1250+1440*Math.sin(i*57.12),y=i*.19
      c.strokeStyle=i%3?'#2e201db3':'#d6c6b477'
      c.lineWidth=.52+i%4*.2;c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x-60,y+Math.cos(y*.09)*5,x-181,y-1,x-237-i%147,y+4*Math.sin(y*.06))
      c.stroke()
    }
  }).map
  walnut.bumpScale=.0018
  // Oiled walnut slab with an inset steel frame and splayed trestles.
  const steel=mat(0x191918,.46,.31)
  bevel(0,.854,0,3,.052,1.3,.022,walnut)
  for(const z of [-.22,.22])bevel(0,.799,z,2.34,.049,.043,.005,steel)
  for(const side of [-1,1]){
    const trestle=group(side*1.19,0,0)
    bevel(0,.8,0,.072,.056,.83,.006,steel,trestle)
    bevel(side*.064,.249,0,.033,.029,.78,.004,steel,trestle)
    for(const dir of [-1,1]){
      const lower=v(.1*side,.015,.484*dir),upper=v(0,.803,.182*dir)
      const length=upper.distanceTo(lower)
      const leg=bevel(.05*side,.409,.333*dir,.056,length,.042,.006,steel,trestle)
      leg.quaternion.setFromUnitVectors(v(0,1,0),upper.sub(lower).normalize())
      round(.1*side,.014,.484*dir,.028,.025,iron,trestle)
    }
  }

  // Bent walnut shell, upholstered seat and black tubular legs.
  const chair=group(-.58,.018,1.18);chair.rotation.y=Math.PI-.48
  for(const side of [-1,1]){
    for(const dir of [-1,1]){
      curve([[.302*side,.01,.274*dir],[.257*side,.393,.222*dir],[.214*side,.493,.174*dir]],.017,steel,chair)
    }
    curve([[.25*side,.48,-.20],[.254*side,.52,-.278],[.255*side,.77,-.32],[.257*side,.96,-.343]],.015,steel,chair)
  }
  bevel(0,.522,0,.68,.096,.62,.046,leather,chair)
  const shellBack=group(0,.87,-.35,chair);shellBack.rotation.x=-.125
  function bow(part,k){
    const attr=part.geometry.attributes.position
    for(let i=0;i<attr.count;i++)attr.setZ(i,attr.getZ(i)+k*attr.getX(i)**2)
    part.geometry.computeVertexNormals()
  }
  bow(bevel(0,0,0,.76,.236,.047,.022,walnut,shellBack),.64)
  bow(bevel(0,0,.047,.716,.196,.067,.031,leather,shellBack),.64)

  // Folded linen over brass. The fabric emits a little less light at the seams.
  const lamp=group(-1.08,.88,-.04)
  surface(0,.002,0,.63,.56,shade,lamp)
  turned([[0,.002],[.174,.002],[.174,.016],[.167,.025],[.065,.032],[.034,.042],[.018,.061],[.014,.112],[.014,.489],[.034,.506],[.034,.545],[0,.55]],brass,lamp).castShadow=false
  round(0,.012,0,.175,.007,steel,lamp)
  const light=new T.MeshBasicMaterial({color:0xffefbf})
  ball(0,.608,0,.077,.096,.077,light,lamp).castShadow=false
  const linen=paint(1024,512,c=>{
    const glow=c.createLinearGradient(0,0,0,512)
    glow.addColorStop(0,'#d5a56a');glow.addColorStop(.11,'#ffe2af')
    glow.addColorStop(.56,'#fff2ca');glow.addColorStop(.94,'#ffde9d');glow.addColorStop(1,'#d99f56')
    c.fillStyle=glow;c.fillRect(0,0,1024,512)
    for(let x=0;x<1024;x+=16){
      const fold=c.createLinearGradient(x,0,x+16,0)
      fold.addColorStop(0,'#81391466');fold.addColorStop(.46,'#fff6d312')
      fold.addColorStop(.51,'#ffffeb55');fold.addColorStop(1,'#72340957')
      c.fillStyle=fold;c.fillRect(x,0,16,512)
    }
    c.fillStyle='#80431510'
    for(let y=0;y<512;y+=3)c.fillRect(0,y,1024,1)
  },true)
  linen.side=T.DoubleSide
  const folds=new T.CylinderGeometry(.173,.303,.332,128,1,true)
  const pleats=folds.attributes.position
  for(let i=0;i<pleats.count;i++){
    if(i%129%2===0)continue
    pleats.setX(i,pleats.getX(i)*1.062)
    pleats.setZ(i,pleats.getZ(i)*1.062)
  }
  mesh(folds,linen,0,.622,0,lamp).castShadow=false
  const piping=new T.MeshBasicMaterial({color:0xffdf9f})
  for(const [y,r] of [[.456,.316],[.788,.18]]){
    const ring=mesh(new T.TorusGeometry(r,.005,6,72),piping,0,y,0,lamp)
    ring.rotation.x=Math.PI/2;ring.castShadow=false
  }
  glow(lamp,0,.605,.10,1.32,1.21,.29)
  glow(lamp,0,.446,.06,.82,.23,.45)

  const laptop=group(-.361,.886,.145);laptop.rotation.y=.17
  surface(0,-.004,0,1.29,.84,shade,laptop)
  const casing=mat(0x88847d,.59,.26)
  bevel(0,.019,0,.794,.038,.506,.009,casing,laptop)
  const keyPositions=[],keyUV=[]
  const keyShape=new T.BoxGeometry().toNonIndexed().attributes.position
  const keys=paint(1800,1080,c=>{
    const rows=[
      'esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉',
      '~ 1 2 3 4 5 6 7 8 9 0 - = delete',
      'tab Q W E R T Y U I O P [ ] |',
      "caps A S D F G H J K L ; ' return",
      'shift Z X C V B N M , . / shift',
      'fn ctrl opt ⌘ _ ⌘ opt ← ↑ ↓ →'
    ]
    c.fillStyle='#24242a';c.fillRect(0,0,1800,1080)
    c.textAlign='center';c.textBaseline='middle'
    rows.forEach((line,j)=>{
      const letters=line.split(' ')
      const widths=letters.map(k=>k==='_'?5.8:k==='shift'?2.3:k==='return'?2:k.length>2&&j?1.5:1)
      const unit=1780/widths.reduce((a,b)=>a+b,0)
      let x=10
      letters.forEach((key,i)=>{
        const w=unit*widths[i],y=10+j*177
        c.beginPath();c.roundRect(x+5,y+6,w-10,159,16)
        const finish=c.createLinearGradient(0,y,0,y+159)
        finish.addColorStop(0,'#36383c');finish.addColorStop(1,'#111318')
        c.fillStyle=finish;c.fill();c.lineWidth=3;c.strokeStyle='#090a0c';c.stroke()
        c.fillStyle='#fff';c.font='bold '+(key.length>1?34:54)+'px Arial'
        if(key!=='_')c.fillText(key,x+w/2,y+84)
        // Batch the raised keycaps, mapping each top to its printed legend.
        for(let k=0;k<keyShape.count;k++){
          const high=keyShape.getY(k)>0
          const u=(x+w/2+keyShape.getX(k)*(w-(high?12:7)))/1800
          const v=(y+85+keyShape.getZ(k)*(high?156:164))/1080
          keyPositions.push((u-.5)*.696,high ? .05 : .043,(v-.5)*.267)
          keyUV.push(u,1-v)
        }
        x+=w
      })
    })
  })
  keys.roughness=.37
  bevel(0,.04,-.08,.701,.007,.273,.003,iron,laptop)
  const caps=new T.BufferGeometry()
  caps.setAttribute('position',new T.Float32BufferAttribute(keyPositions,3))
  caps.setAttribute('uv',new T.Float32BufferAttribute(keyUV,2))
  caps.computeVertexNormals()
  mesh(caps,keys,0,0,-.08,laptop)
  bevel(0,.039,.146,.283,.003,.153,.001,iron,laptop)
  bevel(0,.04,.146,.278,.003,.148,.001,mat(0x969696,.49,.32),laptop)
  round(0,.038,-.231,.015,.688,iron,laptop).rotation.z=Math.PI/2
  const lid=group(0,.032,-.241,laptop);lid.rotation.x=-.255
  bevel(0,.247,0,.794,.494,.024,.01,mat(0x161619,.5,.29),lid)
  const screen=paint(1800,1080,c=>{
    c.scale(2,2)
    const gradient=c.createLinearGradient(0,0,900,540)
    gradient.addColorStop(0,'#081227');gradient.addColorStop(.62,'#1c374e');gradient.addColorStop(1,'#61797f')
    c.fillStyle=gradient;c.fillRect(0,0,900,540)
    c.fillStyle='#faf4e6';c.textAlign='center';c.font='127px Georgia';c.textBaseline='middle';c.fillText('Haejun Jung',450,270,795)
    c.fillStyle='#f1c893';c.fillRect(403,101,94,3)
    c.strokeStyle='#f1c89349';c.lineWidth=1.3;c.strokeRect(25,25,850,490)
  },true)
  mesh(new T.PlaneGeometry(.751,.447),screen,0,.246,.013,lid).castShadow=false
  hit(laptop,'cv')

  const cup=hit(group(.331,.881,-.235),'coffee')
  surface(0,.001,0,.43,.38,shade,cup)
  const ivory=mat(0xffe2be,0,.21)
  turned([[0,.002],[.056,.002],[.069,.005],[.077,.014],[.083,.036],[.094,.144],[.099,.19],[.096,.195],[.092,.195],[.089,.192],[.083,.131],[.07,.028],[0,.028]],ivory,cup)
  const coffee=paint(512,512,c=>{
    const g=c.createRadialGradient(256,256,0,256,256,256)
    g.addColorStop(0,'#140b07');g.addColorStop(.87,'#341a0e');g.addColorStop(.965,'#754529');g.addColorStop(1,'#e9b474')
    c.fillStyle=g;c.fillRect(0,0,512,512)
    for(let i=0;i<410;i++){
      const a=i*2.398,r=246-(17+13*Math.cos(3*a))*Math.sin(i*1.7)**4
      c.beginPath();c.arc(256+r*Math.cos(a),256+r*Math.sin(a),1.4+2*Math.cos(i)**2,0,Math.PI*2)
      c.strokeStyle='#f2bf806b';c.lineWidth=1.6;c.stroke()
    }
    c.strokeStyle='#ffdda363';c.lineWidth=3;c.beginPath();c.arc(256,256,229,3.3,4.2);c.stroke()
  })
  coffee.roughness=.12
  mesh(new T.CircleGeometry(.088,60),coffee,0,.179,0,cup).rotation.x=-Math.PI/2
  mesh(new T.TorusGeometry(.097,.0025,8,40),brass,0,.182,0,cup).rotation.x=Math.PI/2
  curve([[.084,.146,0],[.145,.15,0],[.164,.108,0],[.142,.064,0],[.08,.047,0]],.012,ivory,cup)
  const steam=new T.MeshBasicMaterial({color:0xfaf3de,transparent:true,opacity:.16,depthWrite:false})
  const wisps=[-.028,.022].map(x=>curve([[x,.196,0],[x+.011,.254,.01],[x-.018,.33,0],[x+.02,.43,0]],.003,steam,cup))
  const sheets=group(1.062,.882,.386);sheets.rotation.y=.16
  for(let i=0;i<3;i++)box(0,i*.003,0,.454,.002,.32,0xf5dcb0,sheets).rotation.y=i*.076
  const notes=paint(708,500,c=>{
    c.fillStyle='#f1e4c8';c.fillRect(0,0,708,500)
    c.fillStyle='#523c2c';c.font='italic 36px Georgia';c.fillText('Research notes',44,72)
    c.font='22px Georgia';c.fillText('I.     Entrepreneurship and strategy',44,133)
    c.lineWidth=2;c.strokeStyle='#735743'
    for(let i=0;i<10;i++){c.beginPath();c.moveTo(44,176+i*28);for(let j=0;j<92-i%3*18;j++)c.lineTo(45+j*6,176+i*28+6*Math.sin(i+45*j*j));c.stroke()}
  })
  surface(0,.0075,0,.454,.32,notes,sheets).rotation.set(-Math.PI/2,.152,0,"YXZ")
  const gold=mat(0xffdf9b,.15)
  const pen=group(.04,.023,.043,sheets);pen.rotation.z=Math.PI/2;pen.rotation.x=-.38
  turned([[0,-.18],[.014,-.17],[.014,-.069],[.012,-.067],[.012,.115],[.008,.132],[0,.142]],mat(0x151713,.31,.22),pen)
  turned([[.009,.13],[.002,.172],[0,.178]],gold,pen)
  for(const y of [-.16,-.07,.108])round(0,y,0,.013,.006,gold,pen)
  curve([[.011,-.16,0],[.019,-.154,0],[.019,-.115,0],[.017,-.087,0]],.0027,brass,pen)

  hit(sheets,'about')

  const globe=hit(group(1.036,.88,-.177),'globe')
  surface(0,.003,0,.77,.72,shade,globe)
  turned([[0,.003],[.184,.003],[.184,.028],[.174,.036],[.164,.04],[.16,.063],[.143,.076],[.128,.08],[.103,.11],[0,.11]],edge,globe)
  round(0,.038,0,.17,.008,brass,globe)
  round(0,.106,0,.114,.012,light,globe)
  glow(globe,0,.122,.08,.65,.32,.73)
  const axis=group(0,.423,0,globe);axis.rotation.z=-.36
  const mask=document.createElement('canvas')
  mask.width=1024;mask.height=512
  const c=mask.getContext('2d')
  for(const d of [
      'M 40 65 L250 50 332 91 245 155 256 176 170 163 231 228 139 197 120 119Z',
      'M 227 215 L300 228 388 272 320 348 275 419 235 320 209 269Z',
      'M 296 34 L455 15 379 97Z',
      'M 469 200 L526 152 599 173 637 227 672 222 633 270 621 318 570 359 540 269 496 267Z',
      'M 484 164 L534 94 603 95 632 67 827 43 994 81 858 122 861 163 804 203 830 242 768 187 724 240 680 170 638 220 588 135 549 150 525 131Z',
      'M 841 313 L925 276 956 352 926 375 898 348 844 358Z'
    ])c.fill(new Path2D(d))
  const land=c.getImageData(0,0,1024,512).data
  const points=[],colors=[]
  let seed=271
  function noise(){return (seed=seed*16807%2147483647)/2147483647}
  for(let i=0;i<22000;i++){
    const y=noise()*2-1,a=noise()*Math.PI*2,r=Math.sqrt(1-y*y)
    const u=Math.floor(a*1024/(Math.PI*2)+noise()*10-5)&1023
    const row=Math.floor(Math.acos(y)*512/Math.PI+noise()*10-5)
    if(!land[(u+1024*row)*4+3]&&noise()>.046)continue
    const intensity=.27+.72*noise()
    points.push(.292*r*Math.sin(a),.292*y,.292*r*Math.cos(a))
    colors.push(intensity,intensity*.77,intensity*.45)
  }
  const cloud=new T.BufferGeometry()
  cloud.setAttribute('position',new T.Float32BufferAttribute(points,3))
  cloud.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const earth=put(axis,new T.Points(cloud,new T.PointsMaterial({vertexColors:true,size:.009,
    blending:T.AdditiveBlending,transparent:true,opacity:.49,depthWrite:false})),0,0,0)
  earth.raycast=()=>{}
  const shell=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{visibility:{value:1}},
    vertexShader:'varying float rim; void main(){vec4 p=modelViewMatrix*vec4(position,1.);rim=1.-max(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float visibility; varying float rim; void main(){float f=pow(rim,2.8);gl_FragColor=vec4(mix(vec3(.17,.09,.04),vec3(1.,.85,.61),f),(.47+.48*f)*visibility);}'})
  const orb=mesh(new T.SphereGeometry(.289,48,32),shell,0,0,0,axis)
  orb.castShadow=false;orb.renderOrder=1;earth.renderOrder=2
  const halo=glow(axis,0,0,0,1.02,1.02,.19)
  for(const part of [earth,orb,halo,...wisps])part.layers.set(1)
  const burst=scatter(T,earth,shell,halo,noise)
  const animate=t=>{
    burst.update(t)
    earth.rotation.y=t*.063-1.94
    wisps.forEach((w,i)=>{w.rotation.y=Math.sin(t*1.6+i*2.6);w.scale.y=.93+.07*Math.sin(t*2+i)})
  }
  animate.scatter=burst.trigger
  return animate
}
