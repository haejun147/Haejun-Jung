// Desk objects in metres. The room owns the render loop and the one-second timer.
window.makeProps = function makeProps(T, scene, earthTexture) {
  const tau = Math.PI * 2
  let seed = 90207
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function prop(key, name) {
    const g = new T.Group()
    g.name = name
    g.userData.key = key
    return g
  }
  const coffee = prop('coffee','Iced Americano')
  const globe = prop('globe','Travel globe')
  let earth
  const clock = prop('clock','Boston time')
  const basic = (color, options={}) => new T.MeshBasicMaterial({color, ...options})
  const finish = (color,metalness=.2,roughness=.39,options={}) =>
    new T.MeshStandardMaterial({color,metalness,roughness,...options})
  const bronze = finish(0xa16c3e,.54,.33)
  const gold = finish(0xe1b471,.52,.23)
  const antiqued = finish(0x513421,.42,.36)
  const black = finish(0x242220,.17,.44)
  function texture(w,h,paint) {
    const canvas=document.createElement('canvas')
    canvas.width=w; canvas.height=h
    paint(canvas.getContext('2d'),w,h)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return map
  }
  function mesh(group,geometry,material,x=0,y=0,z=0) {
    const obj=new T.Mesh(geometry,material)
    obj.position.set(x,y,z)
    group.add(obj)
    return obj
  }
  function turned(group,profile,material) {
    const path=profile.map(([r,y])=>new T.Vector2(r,y))
    return mesh(group,new T.LatheGeometry(path,64),material)
  }
  function ring(group,y,r,t,material) {
    const band=mesh(group,new T.TorusGeometry(r,t,8,72),material,0,y)
    band.rotation.x=-tau/4
    return band
  }
  function disc(group,y,r,mat) {
    const face=mesh(group,new T.CircleGeometry(r,64),mat,0,y)
    face.rotation.x=-tau/4
    return face
  }
  const shadowMap=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#0c0000d9')
    g.addColorStop(.42,'#0c0000ba')
    g.addColorStop(.68,'#0c000040')
    g.addColorStop(1,'#0c000000')
    c.fillStyle=g; c.fillRect(0,0,128,128)
  })
  function shade(group,x,y,z,w,d,opacity) {
    const s=mesh(group,new T.PlaneGeometry(w,d),basic(0xffffff,{map:shadowMap,
      transparent:true,depthWrite:false,opacity}),x,y,z)
    s.rotation.x=-tau/4
    s.raycast=()=>{}
  }

  // Ice and glass. Painted window reflections replace an expensive transmission pass.
  {
    shade(coffee,0,.0003,0,.21,.21,.93)
    shade(coffee,.051,.0004,.004,.255,.14,.43)
    const cork=texture(256,256,(c,w,h)=>{
      c.fillStyle='#b17843'; c.fillRect(0,0,w,h)
      for(let i=0;i<12000;i++) {
        c.fillStyle=rand()<.5?'#432116':'#fbd08e'
        c.globalAlpha=rand()*.52
        c.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*2)
      }
      c.globalAlpha=1
      c.lineWidth=2; c.strokeStyle='#713c24'
      c.beginPath();c.arc(128,128,120,0,tau);c.stroke()
    })
    turned(coffee,[[.056,0],[.058,.001],[.058,.005],[.057,.006]],finish(0x885131,0,.8))
    disc(coffee,.006,.057,finish(0xffffff,0,.73,{map:cork}))
    shade(coffee,0,.0062,0,.105,.105,1)
    const brew=texture(512,256,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      for(const [stop,col] of [[0,'#bf6a2b'],[.06,'#693014'],[.29,'#3b1707'],[.6,'#1c0b07'],[.94,'#371204'],[1,'#8c360b']])
        g.addColorStop(stop,col)
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<30;i++) {
        c.save()
        c.translate(rand()*w,rand()*h*.36)
        c.rotate(rand()*2.1)
        const edge=c.createLinearGradient(-21,0,24,20)
        edge.addColorStop(0,'#ffe3a330');edge.addColorStop(.3,'#f7903816');edge.addColorStop(1,'#2005004a')
        c.fillStyle=edge;c.fillRect(-21,-27,43,54);c.restore()
      }
    })
    mesh(coffee,new T.CylinderGeometry(.0432,.0365,.117,64,1,true),basic(0xffffff,{map:brew}),0,.0755)
    disc(coffee,.1341,.04325,finish(0x512008,.1,.17))
    ring(coffee,.1344,.0424,.00082,finish(0xac5b1b,.1,.24))
    const glassMap=texture(512,512,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,0)
      g.addColorStop(0,'#d7edff17')
      for(const [u,light,width] of [[.04,'#fff7d471',.018],[.18,'#e4f5ff72',.025],[.29,'#ffedd6aa',.01],
        [.345,'#c0def95a',.064],[.385,'#e6faff8e',.003],[.45,'#ffffff31',.009],
        [.6,'#ffc37072',.008],[.655,'#ffd89286',.022],[.75,'#ffc976ae',.009],[.88,'#ffffff5a',.033]]){
        g.addColorStop(u-width,'#d7edff08');g.addColorStop(u,light);g.addColorStop(u+width,'#d7edff09')
      }
      g.addColorStop(1,'#d7edff17')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<500;i++){
        const x=rand()*w,y=18+rand()*(h-68),r=.5+rand()**3*2.3
        c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle='#1f0e0850';c.fill()
        c.beginPath();c.arc(x-r*.26,y-r*.43,r*.62,0,tau);c.fillStyle='#fffbdf69';c.fill()
      }
      c.fillStyle='#fff0d262';c.fillRect(0,h-29,w,3);c.fillRect(0,h-11,w,5)
    })
    const glint=finish(0xf7e6d6,.21,.11,{transparent:true,opacity:.45,depthWrite:false})
    const glass=turned(coffee,[[.037,.0065],[.04,.008],[.04,.017],[.047,.157]],
      basic(0xffffff,{map:glassMap,transparent:true,depthWrite:false}))
    glass.renderOrder=5
    ring(coffee,.157,.0458,.00138,glint).renderOrder=6
    ring(coffee,.158,.04555,.00033,basic(0xffedd1,{transparent:true,opacity:.66,depthWrite:false})).renderOrder=7
    ring(coffee,.01,.038,.0022,glint).renderOrder=5
    mesh(coffee,new T.CylinderGeometry(.039,.037,.01,64),glint,0,.0125).renderOrder=4
    // Small rounded wet facets catch specular highlights, all cubes share a draw.
    const cube=new T.BoxGeometry(1,1,1,4,4,4)
    const {position,normal}=cube.attributes
    const frost=[]
    for(let i=0;i<position.count;i++){
      const p=new T.Vector3().fromBufferAttribute(position,i)
      for(const axis of ['x','y','z'])if(Math.abs(p[axis])===.25)p[axis]*=1.68
      const inner=p.clone().clampScalar(-.39,.39),n=p.sub(inner).normalize()
      inner.addScaledVector(n,.11)
      position.setXYZ(i,inner.x,inner.y,inner.z)
      normal.setXYZ(i,n.x,n.y,n.z)
      const high=inner.y+.5
      const clarity=.6*high*high+.24*Math.max(0,n.y)+.15*rand()
      frost.push(.54+.46*clarity,.28+.71*clarity,.15+.84*clarity)
    }
    cube.setAttribute('color',new T.Float32BufferAttribute(frost,3))
    const cubes=new T.InstancedMesh(cube,finish(0xeef8ff,.07,.15,{
      opacity:.70,vertexColors:true,transparent:true,depthWrite:true}),8)
    const form=new T.Object3D()
    for(let i=0;i<8;i++){
      const angle=tau*i/7,r=i===7?0:.028
      form.position.set(r*Math.sin(angle),.135+rand()*.006,r*Math.cos(angle))
      form.rotation.set(rand()-.5,angle+(rand()-.5)*.6,rand()-.5)
      form.scale.set(.021+rand()*.004,.018+rand()*.005,.023+rand()*.004)
      form.updateMatrix();cubes.setMatrixAt(i,form.matrix)
      cubes.setColorAt(i,new T.Color([0xded1c4,0xfcf8ef,0xe3ebf7,0xffdfca][i%4]))
    }
    cubes.renderOrder=2;coffee.add(cubes)
    const drops=new T.InstancedMesh(new T.SphereGeometry(1,7,5),glint,55)
    for(let i=0;i<drops.count;i++){
      const a=rand()*tau,y=.03+rand()*.1,r=.04+(y-.017)*.05,s=.0006+.0008*rand()
      form.position.set(r*Math.sin(a),y,r*Math.cos(a))
      form.rotation.set(0,0,0)
      form.scale.set(s,s*(1+rand()),s)
      form.updateMatrix();drops.setMatrixAt(i,form.matrix)
    }
    drops.renderOrder=7;coffee.add(drops)
  }

  // Tilted antique atlas, on a turned foot. The numbered meridian lies coaxial
  // with the north and south pole pins.
  {
    shade(globe,.002,.0003,0,.34,.33,1)
    shade(globe,.074,.00035,0,.49,.32,.49)
    turned(globe,[[.091,0],[.093,.003],[.093,.008],[.091,.011],[.082,.013],[.08,.016],
      [.073,.021],[.055,.024],[.04,.026],[.027,.032],[.022,.036],[.019,.04],[.019,.052],
      [.024,.056],[.023,.061],[.014,.066],[0,.066]],bronze)
    ring(globe,.01,.091,.0016,gold)
    ring(globe,.017,.079,.0012,antiqued)
    ring(globe,.025,.042,.0013,gold)
    ring(globe,.043,.02,.002,antiqued)
    const axis=new T.Group()
    axis.position.y=.236;axis.rotation.z=-23.44*tau/360
    globe.add(axis)
    axis.rotation.x=.25
    earth=mesh(axis,new T.SphereGeometry(.157,72,48),finish(0xf5ddbe,.08,.59,{
      map:earthTexture,emissiveMap:earthTexture,emissive:0x514838
    }))
    earth.rotation.y=-1.17
    const engraving=texture(128,2048,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,0)
      ;['#80552d','#eac587','#b8884f','#c79a5d','#926338'].forEach((col,i)=>g.addColorStop(i/4,col))
      c.fillStyle=g;c.fillRect(0,0,w,h)
      c.fillStyle='#553016'
      for(let i=0;i<90;i++){
        const y=i*h/90
        c.fillRect(1,y,i%5?27:52,i%5?3:5)
        if(i%5===0){c.font='bold 30px Georgia';c.fillText(String(Math.abs(90-2*i)),63,y+12)}
      }
    })
    // Continue beyond the south pin to meet the pedestal below the centre.
    const span=tau*(180+23.44+3)/360
    const arc=new T.RingGeometry(.17,.184,100,1,tau/4,span)
    const pos=arc.attributes.position,uv=arc.attributes.uv
    for(let i=0;i<pos.count;i++)uv.setXY(i,i>=101?1:0,(i%101)/100)
    for(const z of [-.004,.004])mesh(axis,arc,finish(0xffffff,.21,.37,{map:engraving,side:T.DoubleSide}),0,0,z)
    for(const r of [.17,.184]){
      const edge=new T.CylinderGeometry(r,r,.008,100,1,true,tau/2,span)
      mesh(axis,edge,r===.17?finish(0x60381d,.37,.41,{side:T.BackSide}):bronze).rotation.x=tau/4
    }
    for(const sign of [-1,1]){
      mesh(axis,new T.CylinderGeometry(.0035,.0035,.031,20),gold,0,.172*sign)
      mesh(axis,new T.SphereGeometry(.008,20,12),gold,0,.16*sign).scale.y=.49
      mesh(axis,new T.SphereGeometry(.0054,20,12),gold,0,.187*sign)
    }
  }

  const hour=new T.Group(),minute=new T.Group(),second=new T.Group()
  {
    shade(clock,.006,.00035,0,.27,.126,.93)
    for(const x of [-.048,.048]){
      mesh(clock,new T.CylinderGeometry(.007,.009,.03,16),black,x,.015)
      mesh(clock,new T.CylinderGeometry(.009,.009,.002,16),bronze,x,.003)
      shade(clock,x,.00038,0,.045,.045,.9)
    }
    const body=new T.Group()
    body.position.y=.101;body.rotation.x=-.08;clock.add(body)
    const casework=turned(body,[[0,-.03],[.079,-.03],[.085,-.028],[.088,-.023],[.089,-.018],
      [.089,.021],[.088,.025],[.085,.028],[.081,.028],[.079,.026],[.079,.015]],black)
    casework.rotation.x=tau/4
    mesh(body,new T.TorusGeometry(.0801,.0008,8,96),bronze,0,0,.026)
    const dial=texture(768,768,(c,w,h)=>{
      c.translate(w/2,h/2)
      const g=c.createRadialGradient(-50,87,135,0,0,w/2)
      g.addColorStop(0,'#fcf3d8');g.addColorStop(.76,'#f7eacb')
      g.addColorStop(.94,'#dbc7a7');g.addColorStop(1,'#84725f')
      c.fillStyle=g;c.fillRect(-384,-384,w,h)
      c.fillStyle='#26221e';c.textAlign='center';c.textBaseline='middle'
      for(let i=0;i<60;i++){
        const a=i*tau/60
        c.save();c.rotate(a)
        if(i%5===0)c.fillRect(-6,-351,12,34)
        else c.fillRect(-2,-351,4,19)
        c.restore()
        if(i%5===0){
          c.font='600 54px Arial'
          c.fillText(String(i/5||12),Math.sin(a)*274,-Math.cos(a)*274)
        }
      }
      c.font='600 24px Arial';c.fillText('B O S T O N',0,-137)
      c.font='19px Arial';c.fillStyle='#765f49';c.fillText('EASTERN TIME',0,146)
    })
    mesh(body,new T.CircleGeometry(.0796,96),basic(0xfbeddf,{map:dial}),0,0,.0158)
    const graphite=basic(0x1d1918),red=basic(0xca3417)
    function hand(g,width,length,tail,mat,z) {
      const outline=new T.Shape()
      outline.moveTo(-width/2,-tail)
      outline.lineTo(width/2,-tail)
      outline.lineTo(width*.35,length)
      outline.lineTo(-width*.35,length)
      outline.closePath()
      const shape=new T.ShapeGeometry(outline)
      mesh(g,shape,basic(0x261009,{transparent:true,opacity:.19,depthWrite:false}),.001,-.0015,-.0003)
      mesh(g,shape,mat)
      g.position.z=z;body.add(g)
    }
    hand(hour,.0065,.041,.009,graphite,.017)
    hand(minute,.0047,.062,.011,graphite,.019)
    hand(second,.00135,.073,.018,red,.021)
    mesh(second,new T.CircleGeometry(.0037,24),red,0,-.018,.0001)
    mesh(body,new T.CircleGeometry(.005,32),red,0,0,.022)
    mesh(body,new T.CircleGeometry(.002,20),bronze,0,0,.023)
    const glass=texture(128,128,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w*.64,h)
      g.addColorStop(0,'#d6edff54');g.addColorStop(.37,'#d6edff15')
      g.addColorStop(.38,'#d6edff00');g.addColorStop(1,'#fff0cb0b')
      c.fillStyle=g;c.fillRect(0,0,w,h)
    })
    mesh(body,new T.CircleGeometry(.0793,80),basic(0xffffff,{map:glass,transparent:true,depthWrite:false}),0,0,.025)
  }
  const boston=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',
    hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})
  function updateClock() {
    const [h,m,s]=boston.format(new Date()).split(':').map(Number)
    second.rotation.z=-tau*s/60
    minute.rotation.z=-tau*(m+s/60)/60
    hour.rotation.z=-tau*(h%12+m/60+s/3600)/12
  }
  updateClock()
  return {coffee,globe,earth,clock,updateClock}
}
