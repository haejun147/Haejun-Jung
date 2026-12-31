window.furnish=function({T,scene:room,box,wood,hit,images}) {
  const scene=new T.Group()
  scene.name='Writing desk'
  scene.scale.setScalar(.84)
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
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map})
  }
  function surface(x,y,z,w,d,m,p){
    const o=mesh(new T.PlaneGeometry(w,d),m,x,y,z,p);o.rotation.x=-Math.PI/2;o.castShadow=false;if(m===shade)o.raycast=()=>{};return o
  }
  // Keep planar faces and their UVs intact while rounding the outer edges.
  function bevel(x,y,z,w,h,d,r,m,p,steps=6){
    const shape=new T.BoxGeometry(w,h,d,steps,6,6)
    const {position,normal}=shape.attributes
    const limit=v(w/2-r,h/2-r,d/2-r),min=limit.clone().negate()
    for(let i=0;i<position.count;i++){
      const a=new T.Vector3().fromBufferAttribute(position,i)
      for(const k of ['x','y','z']) {
        const half=k==='x'?steps/2:3
        const q=Math.round(half*a[k]/(limit[k]+r))
        a[k]=Math.abs(q)<=half-2?q*limit[k]/(half-2):Math.sign(q)*(limit[k]+r*(Math.abs(q)-half+2)/2)
      }
      const inner=a.clone().clamp(min,limit)
      const n=a.sub(inner).normalize()
      inner.addScaledVector(n,r)
      position.setXYZ(i,inner.x,inner.y,inner.z)
      normal.setXYZ(i,n.x,n.y,n.z)
      if(i>=98&&i<98+14*(steps+1))shape.attributes.uv.setXY(i,.5+inner.x/w,.5+(i<98+7*(steps+1)?-1:1)*inner.z/d)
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
  surface(0,.025,0,4.7,2.6,shade)
  const walnut=wood.clone()
  walnut.roughness=.36
  // Oiled walnut slab with an inset steel frame and splayed trestles.
  const steel=mat(0x191918,.46,.31)
  bevel(0,.848,0,2.52,.064,1.07,.022,walnut)
  for(const z of [-.22,.22])bevel(0,.799,z,2.08,.049,.043,.005,steel)
  for(const side of [-1,1]){
    const trestle=group(side*1.04,0,0)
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
  const chair=group(-.08,.018,.893);chair.rotation.y=Math.PI-.25;chair.scale.set(.94,.973,.91)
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
  bow(bevel(0,0,0,.76,.236,.047,.022,walnut,shellBack,24),.64)
  bow(bevel(0,0,.047,.716,.196,.067,.031,leather,shellBack,24),.64)

  // Folded linen over brass. The fabric emits a little less light at the seams.
  const lamp=group(-.536,.886,-.126);lamp.scale.set(.556,.65,.556)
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
  linen.side=T.DoubleSide;linen.color.set(0xffcd9d)
  const folds=new T.CylinderGeometry(.173,.303,.332,128,1,true)
  const pleats=folds.attributes.position
  for(let i=0;i<pleats.count;i++){
    if(i%129%2===0)continue
    pleats.setX(i,pleats.getX(i)*1.062)
    pleats.setZ(i,pleats.getZ(i)*1.062)
  }
  const shadeMesh=mesh(folds,linen,0,.622,0,lamp)
  shadeMesh.castShadow=false;shadeMesh.userData.occluder=true
  const piping=new T.MeshBasicMaterial({color:0xffdf9f})
  for(const [y,r] of [[.456,.316],[.788,.18]]){
    const ring=mesh(new T.TorusGeometry(r,.005,6,72),piping,0,y,0,lamp)
    ring.rotation.x=Math.PI/2;ring.castShadow=false
  }
  glow(lamp,0,.605,.10,1.32,1.21,.29)
  glow(lamp,0,.446,.06,.82,.23,.45)

  const laptop=group(.02,.89,.175);laptop.rotation.y=.082;laptop.scale.setScalar(.694)
  surface(0,-.004,0,1.29,.84,shade,laptop)
  const casing=mat(0x746f78,.59,.26)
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
  bevel(0,.247,0,.794,.494,.024,.01,mat(0x161619,.5,.29),lid).userData.occluder=true
  const screen=new T.MeshBasicMaterial({map:images.screen,color:0xe8e3de})
  mesh(new T.PlaneGeometry(.751,.447),screen,0,.246,.013,lid).castShadow=false
  hit(laptop,'desktop')
  curve([[-.247,.91,.065],[-.36,.91,.05],[-.4,.89,-.25],[-.6,.89,-.51],[-.62,.87,-.55],[-.59,.19,-.53]],.004,steel,scene)
  const jot=hit(group(.685,.883,.288),'about')
  jot.rotation.y=.13
  surface(0,.001,0,.75,.53,shade,jot)
  bevel(0,.008,0,.509,.012,.369,.006,edge,jot)
  for(const dir of [-1,1]){
    const side=dir===-1
    bevel(dir*.123,.02,0,.24,.02,.352,.006,mat(0xc7ac86),jot)
    const ink=paint(640,900,c=>{
      const g=c.createLinearGradient(0,0,640,0)
      ;['#ba9b70','#ecd8ae','#fff1cd','#e6d6b4'].forEach((v,i)=>g.addColorStop(side?1-[0,.09,.46,1][i]:[0,.09,.46,1][i],v))
      c.fillStyle=g;c.fillRect(0,0,640,900);c.fillStyle='#393128';c.font='42px "Bradley Hand",cursive'
      c.fillText(side?'New ideas':'Questions for later',65,81)
      const lines=side?['Same idea. Different value.','','What do I notice that someone','else might miss entirely?','','How does a founder look at','an empty restaurant at 3 p.m.?','','What if the empty tables could','be a workspace by the hour?','','Talk to founders. Ask when','they first saw the opportunity.']:['What do founders learn','from a failed attempt?','','What do they keep?','What do they let go?','','How do they tell the story?','','Come back to this tomorrow.','','Follow up with a coffee.']
      c.font='29px "Bradley Hand", cursive'
      lines.forEach((v,i)=>c.fillText(v,58+9*Math.sin(i*10),161+i*49,520))
      c.strokeStyle='#8e5635';c.beginPath();c.moveTo(60,99);c.quadraticCurveTo(220,90,399,95);c.stroke()
    })
    const page=mesh(new T.PlaneGeometry(.243,.35,22,1),ink,dir*.122,.031,0,jot)
    page.rotation.x=-Math.PI/2
    const pos=page.geometry.attributes.position
    for(let i=0;i<pos.count;i++)pos.setZ(i,.019*Math.sin(Math.pow((.122+dir*pos.getX(i))/.244,.68)*Math.PI))
    page.geometry.computeVertexNormals()
  }
  function writingTool(holder,x,y,z,angle,pencil){
    const pen=group(x,y,z,holder);pen.rotation.y=angle;pen.rotation.z=Math.PI/2
    const body=pencil?mat(0xc38942):iron
    round(0,0,0,.007,.19,body,pen)
    round(0,-.096,0,.0076,.01,brass,pen)
    turned([[.007,.095],[.001,.119],[0,.12]],pencil?mat(0xe3bb8c):brass,pen)
    if(pencil)round(0,-.107,0,.007,.013,mat(0xb85a45),pen)
    else curve([[.006,-.094,0],[.01,-.089,0],[.01,-.043,0],[.006,-.04,0]],.0016,brass,pen)
  }
  writingTool(jot,.104,.056,.02,-.8,false)
  const research=hit(group(-.724,.882,.248),'library')
  surface(0,.0002,0,.97,.59,shade,research)
  for(let i=0;i<2;i++){
    const sheet=group(.157*i-.098,.003+i*.003,0,research)
    sheet.rotation.y=.36-i*.198
    const print=paint(768,992,c=>{
      c.fillStyle=i?'#fff8e8':'#e4daca';c.fillRect(0,0,768,992)
      c.fillStyle='#261c18';c.font='bold 30px Georgia';c.fillText(i?'Contrarian Entrepreneurship':'After Failure',64,76)
      c.font='18px Georgia';c.fillText('Research notes     /     Haejun Jung',64,116)
      for(let row=0;row<43;row++){
        if(row%9===8)continue
        for(let j=0;j<2;j++){
          let x=64+j*330
          for(let k=0;x<344+j*330;k++){
            const len=25+19*Math.sin(k*24+row+j)
            c.fillStyle='#474038';c.fillRect(x,173+17*row,len,2.6);x+=len+6
          }
        }
      }
      c.strokeStyle='#a33425';c.lineWidth=3;c.beginPath();c.ellipse(264,383,141,39,-.059,0,Math.PI*2);c.stroke()
      c.fillStyle='#f7c64390';c.fillRect(410,582,247,16);c.fillRect(80,222,227,16)
    })
    surface(0,0,0,.346,.445,print,sheet)
  }
  writingTool(research,.113,.016,.076,-.61,true)

}
