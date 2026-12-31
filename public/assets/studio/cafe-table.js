// A small walnut bistro table. Studio units are metres, the finished surface is y = 0.
window.makeCafeTable=function(T,scene,grain){
  const tau=2*Math.PI
  function place(parent,obj,x=0,y=0,z=0){
    parent.add(obj);obj.position.set(x,y,z);return obj
  }
  function turn(parent,profile,segments,material){
    const points=profile.map(([r,y])=>new T.Vector2(r,y))
    return place(parent,new T.Mesh(new T.LatheGeometry(points,segments),material))
  }
  function paint(w,h,draw){
    const sheet=document.createElement('canvas')
    sheet.width=w;sheet.height=h
    draw(sheet.getContext('2d'),w,h)
    const map=new T.CanvasTexture(sheet)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return map
  }

  // The top half of the study atlas is walnut. Let its grain roll over the eased edge.
  const wood=paint(1536,1536,(c,w,h)=>{
    c.drawImage(grain,0,2,grain.width,grain.height*.493,0,0,w,h)
    const light=c.createLinearGradient(0,h*.27,w,h*.71)
    light.addColorStop(0,'#ffcf8940')
    light.addColorStop(.2,'#fdb8691c')
    light.addColorStop(.58,'#250e0b28')
    light.addColorStop(1,'#130b0d73')
    c.fillStyle=light;c.fillRect(0,0,w,h)
  })
  const top=turn(scene,[[0,-.041],[.501,-.041],[.511,-.039],[.528,-.017],
    [.53,-.011],[.53,-.006],[.529,-.003],[.526,-.0006],[.523,0],[.511,0],[0,0]],144,
    new T.MeshStandardMaterial({map:wood,color:0xd5c7bf,bumpMap:wood,bumpScale:.0005,roughness:.49}))
  const {position,uv}=top.geometry.attributes
  for(let i=0;i<position.count;i++){
    uv.setXY(i,.5+position.getX(i)/1.064,.5-position.getZ(i)/1.064)
  }
  top.rotation.y=.13

  const menu=place(scene,new T.Group(),-.108,0,-.02)
  const vase=place(scene,new T.Group(),-.37,0,-.118)
  menu.rotation.y=.335
  const width=.178,rise=.226,spread=.054
  const slant=Math.hypot(rise,spread),tilt=Math.atan2(spread,rise)
  const face=paint(800,1044,(c,w,h)=>{
    const paper=c.createLinearGradient(0,0,w,h)
    paper.addColorStop(0,'#fff9e8');paper.addColorStop(.46,'#fff3db');paper.addColorStop(1,'#dec6a4')
    c.fillStyle=paper;c.fillRect(0,0,w,h)
    const ink='#762921'
    c.textAlign='center';c.fillStyle=c.strokeStyle=ink
    c.font='normal 58px Baskerville, Georgia, serif'
    c.fillText('Café Haejun',400,171)
    c.font='normal 179px Baskerville, Georgia, serif'
    c.fillText('Menu',400,864)
    c.save()
    c.translate(208,303);c.scale(2.92,2.92)
    c.lineWidth=2.2;c.lineJoin='round';c.lineCap='round'
    for(const path of new DOMParser().parseFromString(window.cafeCup,'image/svg+xml').querySelectorAll('path')){
      const line=new Path2D(path.getAttribute('d'))
      if(path.hasAttribute('fill'))c.fill(line)
      else c.stroke(line)
    }
    c.restore()
    // Broken tooth of uncoated paper, including a little ink bleed at the printed areas.
    const pixels=c.getImageData(0,0,w,h)
    for(let i=0;i<pixels.data.length;i+=4){
      const tooth=(Math.random()-.58)*20
      for(let k=i;k<i+3;k++)pixels.data[k]+=tooth
    }
    c.putImageData(pixels,0,0)
  })
  const stock=new T.MeshStandardMaterial({color:0xdcc7a7,roughness:.86})
  const board=new T.BoxGeometry(width,slant,.0017)
  const front=place(menu,new T.Mesh(board,stock),0,rise/2,spread/2)
  front.rotation.x=-tilt
  const back=place(menu,new T.Mesh(board,stock),0,rise/2,-spread/2)
  back.rotation.x=tilt
  const printed=new T.MeshStandardMaterial({map:face,roughness:.88,emissive:0xffeedc,emissiveMap:face,emissiveIntensity:.18})
  place(front,new T.Mesh(new T.PlaneGeometry(width,slant),printed),0,0,.00093)

  // A thrown, narrow-mouthed celadon bottle with a trimmed foot and a pooled lip.
  const glaze=paint(256,384,(c,w,h)=>{
    const color=c.createLinearGradient(0,0,0,h)
    color.addColorStop(0,'#1b2826');color.addColorStop(.2,'#57786e')
    color.addColorStop(.5,'#465f54');color.addColorStop(.83,'#263a36')
    color.addColorStop(1,'#141612')
    c.fillStyle=color;c.fillRect(0,0,w,h)
    for(let y=0;y<h;y++){
      c.fillStyle='rgba(235,214,159,'+Math.random()*.055+')'
      c.fillRect(0,y,w,1)
    }
    c.fillStyle='#24170966'
    for(let i=0;i<440;i++)c.fillRect(Math.random()*w,Math.random()*h,1,1)
  })
  turn(vase,[[.027,0],[.027,.004],[.032,.006],[.038,.011],[.043,.02],[.046,.033],
    [.0465,.046],[.045,.058],[.041,.068],[.034,.077],[.025,.084],[.016,.092],[.012,.1],
    [.010,.122],[.011,.126],[.010,.127],[.007,.127],[.007,.121],[.008,.104],[0,.1]],
    56,new T.MeshStandardMaterial({map:glaze,bumpMap:glaze,bumpScale:.00025,roughness:.22,envMapIntensity:1.25}))

  // A single plum branch. Vary the direction, tilt, and maturity of each flower.
  const bark=new T.MeshStandardMaterial({color:0x543422,roughness:.82})
  function stem(radius,...points){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    place(vase,new T.Mesh(new T.TubeGeometry(curve,12,radius,6),bark))
  }
  stem(.00145,[0,.104,0],[.003,.134,0],[.017,.172,.003],[.021,.196,.007],
    [.047,.231,.002],[.056,.255,-.005],[.082,.289,-.011],[.088,.316,-.014])
  stem(.00087,[.02,.19,.006],[.004,.215,.011],[-.023,.237,.012],[-.038,.266,.009])
  stem(.0008,[.049,.237,0],[.069,.246,.004],[.103,.248,.009],[.121,.26,.008])
  stem(.0007,[.07,.274,-.01],[.057,.294,-.021],[.055,.31,-.028])
  stem(.0007,[-.018,.234,.012],[-.041,.238,.016],[-.058,.25,.012])
  const petals=new T.InstancedMesh(new T.SphereGeometry(1,10,6),
    new T.MeshStandardMaterial({roughness:.72}),96)
  const part=new T.Object3D(),branch=new T.Object3D()
  branch.add(part)
  let n=0
  function bud(x,y,z,rx,ry,rz,color,angle=0){
    part.position.set(x,y,z);part.scale.set(rx,ry,rz);part.rotation.set(.31,0,angle)
    part.updateMatrixWorld()
    petals.setMatrixAt(n,part.matrixWorld);petals.setColorAt(n++,new T.Color(color))
  }
  function blossom(x,y,z,s,yaw,pitch){
    branch.position.set(x,y,z);branch.rotation.set(pitch,yaw,yaw*.7)
    branch.scale.setScalar(s);branch.updateMatrixWorld()
    for(let j=0;j<5;j++){
      const a=j*tau/5
      bud(-.005*Math.sin(a),.005*Math.cos(a),0,.0045,.0057,.0013,j%2?0xfff4dd:0xf8e3ce,a)
    }
    bud(0,0,.002,.0026,.0026,.0017,0xc38a3c)
  }
  blossom(.089,.317,-.014,.69,.43,-.26)
  blossom(.079,.286,-.01,1,-.33,.24)
  blossom(.085,.292,-.014,.76,1.32,-.62)
  blossom(.058,.255,-.004,.83,.23,-.46)
  blossom(.106,.248,.01,.9,.85,.39)
  blossom(.046,.228,.005,.77,-.66,.52)
  blossom(-.024,.239,.013,1,.18,-.68)
  blossom(-.036,.261,.009,.81,-.79,-.25)
  blossom(.012,.206,.01,.71,.8,-.15)
  branch.position.setScalar(0);branch.rotation.set(0,0,0);branch.scale.setScalar(1);branch.updateMatrixWorld()
  bud(.055,.311,-.028,.0033,.005,.0034,0xf6d5b6)
  bud(-.058,.25,.012,.0038,.005,.0036,0xf1cfaa,.83)
  bud(.121,.26,.008,.0038,.005,.0036,0xffead1,-.75)
  bud(.03,.188,.009,.004,.014,.0015,0x658045,-.98)
  bud(.061,.284,-.018,.004,.011,.0014,0x748849,.97)
  bud(-.009,.225,.015,.0035,.009,.0014,0x617441,.1)
  petals.count=n;vase.add(petals)

  // Bake the diffuse afternoon shadows once. Their planes follow the props but never intercept clicks.
  function shadow(parent,paintShadow){
    const map=paint(640,384,(c)=>{
      c.translate(155,192);c.scale(980,980)
      c.fillStyle='#120707'
      paintShadow(c)
    })
    const obj=place(parent,new T.Mesh(new T.PlaneGeometry(640/980,384/980),
      new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})),165/980,.00025,0)
    obj.rotation.x=-Math.PI/2
    obj.raycast=()=>{}
  }
  shadow(menu,c=>{
    c.filter='blur(13px)';c.globalAlpha=.46
    c.beginPath()
    c.moveTo(-.09,.054);c.lineTo(-.09,-.054);c.lineTo(.09,-.054)
    c.lineTo(.36,-.057);c.lineTo(.09,.054);c.fill()
    c.filter='blur(6px)';c.globalAlpha=.59;c.fillRect(-.093,-.05,.186,.105)
    c.filter='blur(2px)';c.globalAlpha=.92;c.fillRect(-.09,.051,.18,.005)
  })
  shadow(vase,c=>{
    c.filter='blur(9px)';c.globalAlpha=.55
    c.beginPath();c.ellipse(.063,-.024,.111,.044,-.36,0,tau);c.fill()
    c.filter='blur(4px)';c.globalAlpha=.84
    c.beginPath();c.ellipse(.004,0,.034,.03,0,0,tau);c.fill()
  })
  return {menu,vase}
}
