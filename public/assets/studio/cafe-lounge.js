// Local wall coordinates start at floor level. Positive Z always points into the café.
window.makeCafeLounge=function({T,scene,grain,room,office}){
  const pi=Math.PI,mid=.415
  function group(x,z,angle){
    const g=new T.Group()
    g.position.set(x,-.74,z);g.rotation.y=angle;scene.add(g)
    return g
  }
  const rear=group(mid,3.25,pi),right=group(3.5,0,-pi/2)
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
  const flat=map=>new T.MeshBasicMaterial({map})
  const finish=(color,roughness=.64,map=null)=>new T.MeshStandardMaterial({color,map,roughness})
  function texture(w,h,draw){
    const image=document.createElement('canvas')
    image.width=w;image.height=h;draw(image.getContext('2d'),w,h)
    const map=new T.CanvasTexture(image)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return map
  }
  function put(parent,geo,mat,x,y,z,w=1,h=1,d=1){
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
    return m
  }
  const lathe=points=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),48)
  function repeat(parent,geo,mat,locations){
    const obj=new T.InstancedMesh(geo,mat,locations.length),p=new T.Object3D()
    locations.forEach(([x,y,z,w=1,h=1,d=1,a=0,b=0,t=0],i)=>{
      p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.set(a,b,t)
      p.updateMatrix();obj.setMatrixAt(i,p.matrix)
    })
    parent.add(obj)
  }
  const timber=texture(1024,512,(c,w,h)=>{
    c.drawImage(grain,0,0,grain.width,grain.height*.493,0,0,w,h)
  })
  const wood=finish(0xb79b87,.53,timber),smoked=finish(0x614e48,.64,timber)
  const iron=finish(0x241b16,.4),brass=finish(0xc09259,.4)
  brass.metalness=.58
  const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{
    const radial=c.createRadialGradient(64,64,0,64,64,64)
    radial.addColorStop(0,'#100501dd');radial.addColorStop(.5,'#1005009a');radial.addColorStop(1,'#10050000')
    c.fillStyle=radial;c.fillRect(0,0,128,128)
  })})
  function shadow(p,x,y,z,w,d){
    const s=put(p,plane,shade,x,y,z,w,d)
    s.rotation.x=-pi/2;s.raycast=()=>{}
  }
  function pool(c,x,y,r,hot,fade){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,hot);g.addColorStop(1,fade)
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  // Pigment, paper lamps and the contact shadow of the frame baked into warm plaster.
  const plaster=texture(1536,696,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#38251c');wash.addColorStop(.24,'#755139')
    wash.addColorStop(.57,'#9a6e4d');wash.addColorStop(.72,'#593721');wash.addColorStop(1,'#160f0a')
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    c.globalAlpha=.2;c.globalCompositeOperation='overlay'
    for(let x=0;x<w;x+=144)for(let y=0;y<h;y+=48)c.drawImage(room,742,224,144,48,x,y,144,48)
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
    for(const x of [361,1175])pool(c,x,276,277,'#ffb35899','#ffa52d00')
    c.shadowColor='#190900';c.shadowBlur=26;c.shadowOffsetY=8
    c.fillStyle='#412818';c.fillRect(532,144,472,238)
    c.shadowBlur=0
    const edges=c.createLinearGradient(0,0,w,0)
    for(const [u,alpha] of [[0,.92],[.1,.25],[.2,0],[.8,0],[.93,.19],[1,.9]])edges.addColorStop(u,'rgba(25,10,4,'+alpha+')')
    c.fillStyle=edges;c.fillRect(0,0,w,h)
  })
  put(rear,plane,flat(plaster),0,1.4,0,6.175,2.8)
  repeat(rear,cube,smoked,[[0,2.725,.047,6.17,.15,.096],[0,.45,.04,6.17,.90,.08],
    [0,.91,.066,6.17,.035,.133],[-2.99,1.4,.078,.19,2.8,.16],[2.99,1.4,.078,.19,2.8,.16]])

  // A landscape print in dilute indigo ink on pale mulberry paper.
  const print=texture(1152,576,(c,w,h)=>{
    c.fillStyle='#efe5cf';c.fillRect(0,0,w,h)
    c.fillStyle='#bd5635';c.beginPath();c.arc(768,131,64,0,2*pi);c.fill()
    const ridges=['#a6aaa0','#83918c','#5a7272','#365358','#243739']
    ridges.forEach((ink,i)=>{
      c.beginPath();c.moveTo(0,h)
      for(let x=0;x<=w;x++){
        const u=x/w,peak=Math.sin(4.8*u+2.3*i)*83+Math.sin(13*u+i)*35
        const fold=Math.sin(36*u+i)*13+Math.cos(89*u+i)*6+Math.sin(236*u)*2
        c.lineTo(x,248+53*i+peak+fold+Math.random()*3)
      }
      c.lineTo(w,h);c.closePath()
      const mist=c.createLinearGradient(0,214+i*53,0,420+i*53)
      mist.addColorStop(0,ink);mist.addColorStop(1,i>2?ink:'#eee5d2')
      c.fillStyle=mist;c.fill()
    })
    c.fillStyle='#a6341d';c.fillRect(1059,491,21,28)
    c.fillStyle='#eeddbb';c.fillRect(1064,495,3,18);c.fillRect(1069,503,8,3)
    const paper=c.getImageData(0,0,w,h)
    for(let i=0;i<paper.data.length;i+=4){
      const fiber=(Math.random()-.5)*23
      paper.data[i]+=fiber;paper.data[i+1]+=fiber;paper.data[i+2]+=fiber
    }
    c.putImageData(paper,0,0)
  })
  put(rear,cube,smoked,0,1.745,.039,1.94,1.004,.078)
  put(rear,plane,finish(0xf4e5d0),0,1.745,.08,1.888,.952)
  put(rear,plane,finish(0xffffff,.91,print),0,1.745,.081,1.66,.83)

  // Upright walnut fins run past a flush office door and an inset display for a moon jar.
  const fins=texture(1024,1024,(c,w,h)=>{
    c.translate(w,0);c.rotate(pi/2)
    c.drawImage(grain,0,0,grain.width,grain.height*.493,0,0,h,w)
    for(let y=0;y<w;y+=32){
      const g=c.createLinearGradient(0,y,0,y+32)
      g.addColorStop(0,'#0c0502ef');g.addColorStop(.23,'#1f0a03ad')
      g.addColorStop(.29,'#fdb87852');g.addColorStop(.36,'#170b0715');g.addColorStop(1,'#15050174')
      c.fillStyle=g;c.fillRect(0,y,h,32)
    }
  })
  fins.wrapS=T.RepeatWrapping;fins.repeat.x=4
  put(right,plane,finish(0x937767,.61,fins),-.145,1.4,0,6.795,2.8)
  repeat(right,cube,smoked,[[-.145,2.727,.04,6.79,.148,.08],[-.145,.052,.018,6.79,.104,.036]])
  const portal=group(3.49,-1.65,-pi/2)
  portal.userData.cafe='office'
  const door=window.walnutDoor({T,portal,texture,wood,brass,viewImage:office,grain,width:.92,h:2.09,ajar:.07})
  const letters=texture(512,144,(c,w,h)=>{
    c.fillStyle='#edcf9f';c.textAlign='center';c.textBaseline='middle'
    c.font='normal 102px Georgia,serif';c.fillText('Office',w/2,h/2)
  })
  const label=flat(letters);label.alphaTest=.32
  put(portal,plane,label,0,2.277,.024,.68,.191)

  const inset=texture(512,512,(c,w,h)=>{
    c.fillStyle='#412b21';c.fillRect(0,0,w,h)
    pool(c,256,141,359,'#e2a56e','#c1894000')
    pool(c,256,416,143,'#180e08a0','#16070000')
  })
  const niche=1.17
  put(right,plane,flat(inset),niche,1.34,.006,1.16,1.24)
  repeat(right,cube,wood,[[niche,.72,.201,1.24,.052,.402],[niche,1.96,.174,1.24,.052,.348],
    [niche-.60,1.34,.174,.04,1.19,.348],[niche+.60,1.34,.174,.04,1.19,.348]])
  const jar=lathe([[.107,0],[.11,.027],[.147,.056],[.194,.108],[.233,.176],[.246,.238],[.243,.296],
    [.222,.361],[.181,.417],[.106,.465],[.097,.486],[.109,.509],[.107,.513],[.095,.513],[.087,.484],[.094,.457],[0,.41]])
  put(right,jar,finish(0xf2e6d1,.26),niche,.746,.252)
  shadow(right,niche,.747,.25,.48,.21)

  // Long upholstered banquette with softly crowned seat pads and loose end pillows.
  repeat(rear,cube,wood,[[0,.215,.405,4.92,.26,.686],[0,.345,.44,4.95,.038,.69],
    [0,.67,.107,4.94,.66,.095],[-2.45,.382,.42,.07,.57,.70],[2.45,.382,.42,.07,.57,.70]])
  put(rear,cube,iron,0,.05,.375,4.71,.1,.56)
  shadow(rear,0,.002,.53,6.18,1.55)
  function cushion(w,h,d,r){
    const geo=new T.BoxGeometry(w,h,d,8,8,8)
    const {position,normal}=geo.attributes,pt=new T.Vector3(),axis=new T.Vector3()
    const half=new T.Vector3(w,h,d).multiplyScalar(.5),core=half.clone().subScalar(r)
    for(let i=0;i<position.count;i++){
      pt.fromBufferAttribute(position,i).divide(half)
      for(const key of ['x','y','z']){
        const v=pt[key]
        axis[key]=Math.sign(v)*Math.max(0,Math.abs(v)-.5)
        pt[key]=core[key]*T.MathUtils.clamp(2*v,-1,1)
      }
      axis.normalize();pt.addScaledVector(axis,r)
      pt.z+=.013*Math.sign(pt.z)*(1-(pt.x/half.x)**2)*(1-(pt.y/half.y)**2)
      position.setXYZ(i,pt.x,pt.y,pt.z)
      normal.setXYZ(i,axis.x,axis.y,axis.z)
    }
    return geo
  }
  const linen=texture(384,192,(c,w,h)=>{
    c.fillStyle='#e8e1d8';c.fillRect(0,0,w,h)
    c.fillStyle='#71574730'
    for(let x=0;x<w;x+=2)c.fillRect(x,0,.66,h)
    for(let y=0;y<h;y+=3)c.fillRect(0,y,w,.64)
  })
  const fabric=finish(0xc19370,.94,linen),centres=[-1.8,-.6,.6,1.8]
  repeat(rear,cushion(1.193,.13,.571,.048),fabric,centres.map(x=>[x,.425,.505]))
  repeat(rear,cushion(1.193,.54,.148,.07),fabric,centres.map(x=>[x,.744,.271,1,1,1,-.151]))
  const pillow=cushion(.437,.393,.154,.075)
  repeat(rear,pillow,finish(0x596052,.98,linen),[[-2.133,.699,.44,1,1,1,-.23,-.31,-.115],[2.12,.699,.44,1,1,1,-.23,.31,.12]])
  put(rear,pillow,finish(0x984f31,.98,linen),1.77,.653,.485,.97,.81,.86).rotation.set(-.26,-.16,-.14)
  shadow(rear,-2.12,.491,.46,.71,.39)
  shadow(rear,1.957,.491,.47,1.08,.44)

  // Paired ribbed hanji pendants above two small café tables.
  const paper=texture(192,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#915430');g.addColorStop(.23,'#ffc17a');g.addColorStop(.55,'#ffe4af')
    g.addColorStop(.87,'#ffc97e');g.addColorStop(1,'#a25b30')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=21){c.fillStyle='#74330c70';c.fillRect(0,y,w,2.4)}
    c.fillStyle='#84421b64';c.fillRect(0,0,1,h)
  })
  paper.wrapS=T.RepeatWrapping;paper.repeat.x=9
  const lantern=lathe(Array.from({length:30},(_,i)=>{
    const a=(i/29-.5)*2.58
    return [.218*Math.cos(a),.171*Math.sin(a)]
  }))
  const table=lathe([[.205,0],[.204,.014],[.167,.029],[.084,.045],[.043,.068],[.031,.109],[.031,.56],[.086,.596]])
  const disc=lathe([[0,.596],[.265,.596],[.291,.608],[.297,.615],[.297,.636],[.292,.641],[0,.641]])
  const {position,uv}=disc.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/.6,.5+position.getZ(i)/.6)
  const spots=[-1.63,1.63],depth=1.125
  repeat(rear,table,iron,spots.map(x=>[x,0,depth]))
  repeat(rear,disc,wood,spots.map(x=>[x,0,depth]))
  repeat(rear,lantern,flat(paper),spots.map(x=>[x,1.812,depth]))
  repeat(rear,cube,iron,spots.map(x=>[x,2.383,depth,.006,.834,.006]))
  repeat(rear,new T.CylinderGeometry(.064,.064,.018,32),smoked,spots.map(x=>[x,1.98,depth]))
  for(const x of spots)shadow(rear,x,.003,depth,.97,.87)

  function canStand(x,z){
    if(x>2.68&&z>-2.37&&z<-.94)return false
    if(x>2.88&&Math.abs(z-niche)<.85)return false
    if(z>2.23&&Math.abs(x-mid)<2.71)return false
    return spots.every(s=>(x-mid+s)**2+(z-3.25+depth)**2>.51**2)
  }
  return {door,canStand}
}
