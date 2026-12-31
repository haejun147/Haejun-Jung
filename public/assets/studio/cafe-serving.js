// Tabletop pieces are modelled in millimetres. One group, in metres, owns the entire setting.
window.makeCafeServing=function(T,key){
  const root=new T.Group(),table=new T.Group()
  root.name=key
  table.scale.setScalar(.001)
  root.add(table)
  const tau=Math.PI*2
  let seed=71401
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
  const finish=(color,roughness=.4,metalness=0,opts)=>new T.MeshStandardMaterial({color,roughness,metalness,...opts})
  const translucent={transparent:true,depthWrite:false}
  function add(geo,material,x=0,y=0,z=0,parent=table){
    const m=new T.Mesh(geo,material)
    m.position.set(x,y,z);parent.add(m)
    return m
  }
  function lathe(path,mat,parent=table){
    return add(new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r,y)),64),mat,0,0,0,parent)
  }
  function ring(r,y,t,mat){
    const m=add(new T.TorusGeometry(r,t,8,72),mat,0,y)
    m.rotation.x=-tau/4
    return m
  }
  function disk(r,y,mat){
    const m=add(new T.CircleGeometry(r,64),mat,0,y)
    m.rotation.x=-tau/4
    return m
  }
  function curve(points,r,mat,parent=table){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    return add(new T.TubeGeometry(path,24,r,10,false),mat,0,0,0,parent)
  }
  function map(w,h,paint){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    paint(el.getContext('2d'),w,h)
    const tex=new T.CanvasTexture(el)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    return tex
  }
  function sprinkle(c,w,h,count,light,dark,size=1){
    for(let i=0;i<count;i++){
      c.fillStyle=random()<.5?dark:light
      const r=.5+size*random()**3
      c.fillRect(w*random(),h*random(),r,r)
    }
  }
  const shade=map(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    ;['#180801fa','#190802e0','#18090180','#18080015','#18080000'].forEach((col,i)=>g.addColorStop([0,.42,.65,.88,1][i],col))
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })
  const umbra=basic(0xffffff,{map:shade,...translucent})
  function shadow(x,y,z,w,d,angle=0){
    const mesh=add(new T.PlaneGeometry(w,d),umbra,x,y,z)
    mesh.rotation.set(-tau/4,angle,0,'YXZ');mesh.raycast=()=>{};mesh.renderOrder=-2
  }
  const china=finish(0xfff8ec,.24),gold=finish(0xd3a367,.3,.61)
  const glass=()=>finish(0xe3efed,.15,.16,{...translucent,opacity:.38,side:T.DoubleSide})
  function saucer(r){
    shadow(5,.32,1,r*2.8,r*2.46)
    lathe([[0,2],[33,2],[35,0],[38,0],[41,2],[r-15,6],[r-4,10],[r,13],[r,15],[r-2,16],[r-6,15],[r-17,11],[r-33,7],[0,7]],china)
    ring(r-3,15.84,.46,gold)
  }
  function coaster(r){
    shadow(3,.3,0,r*2.95,r*2.85)
    const oak=map(192,192,(c,w,h)=>{
      c.fillStyle='#b77e4e';c.fillRect(0,0,w,h)
      for(let i=0;i<200;i++){
        c.fillStyle=i%3?'#70371923':'#ffecab30'
        c.fillRect(random()*w-w/2,random()*h,w,random()*2)
      }
      sprinkle(c,w,h,3500,'#ffecab26','#70371922')
    })
    lathe([[0,0],[r-2,0],[r,1],[r,4],[r-1,5],[0,5]],finish(0x986242,.65))
    disk(r-1,5.14,finish(0xffffff,.64,0,{map:oak}))
    shadow(1,5.32,0,r*2.05,r*2.05)
  }
  function handle(mat,x,y,r){
    curve([[x,y+17,0],[x+14,y+20,0],[x+22,y+14,0],[x+21,y+1,0],[x+13,y-10,0],[x+2,y-16,0],[x-7,y-15,0]],r,mat)
  }

  // Thin streaks of reflected daylight, tiny crescents of water and a double glass rim.
  function reflections(c,w,h){
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#ffffff05')
    for(const [u,s,col] of [[.067,.01,'#fffde564'],[.119,.007,'#ffe29c79'],[.2,.039,'#ffd49244'],
      [.302,.024,'#ffefce78'],[.43,.004,'#fffce79f'],[.62,.013,'#f6ffff75'],[.787,.015,'#edf6ff88'],
      [.854,.038,'#dfebff47'],[.894,.005,'#ffffff93'],[.927,.009,'#fffed543']]){
      g.addColorStop(u-s,'#daeeff08');g.addColorStop(u,col);g.addColorStop(u+s,'#d7ecff08')
    }
    g.addColorStop(1,'#ffffff05')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<730;i++){
      const x=w*random(),y=(.11+.77*random())*h,r=.6+random()**4*3.3
      c.beginPath();c.ellipse(x,y,r,r*1.25,0,0,tau);c.fillStyle='#22150949';c.fill()
      c.beginPath();c.arc(x-.32*r,y-.58*r,r*.46,0,tau);c.fillStyle='#fcffffa7';c.fill()
      c.beginPath();c.arc(x+.1*r,y+.12*r,r*.7,.5,2.6);c.strokeStyle='#fff7ce77';c.stroke()
    }
  }
  function iced(matcha){
    coaster(53)
    const rim=glass(),top=matcha?125:140,base=35,r=40,h=top+17
    const drink=map(512,384,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      const tones=matcha?[[0,'#97a949'],[.09,'#49631c'],[.26,'#708830'],[.44,'#b4c86e'],[.62,'#e9e7bd'],[.97,'#fff5dc'],[1,'#d3c6a2']]:
        [[0,'#bf7133'],[.05,'#753814'],[.25,'#4a1907'],[.56,'#1d0c07'],[.9,'#381306'],[1,'#ae4a0f']]
      for(const [stop,col] of tones)g.addColorStop(stop,col)
      c.fillStyle=g;c.fillRect(0,0,w,h)
      if(matcha){
        // Overlapping veils of tea dispersing into the milk.
        for(let i=0;i<36;i++){
          const x=random()*w,y=h*(.32+random()*.31),a=random()*36+9
          const t=c.createLinearGradient(0,y-100,0,y+100)
          t.addColorStop(0,'#4e701600');t.addColorStop(.55,'#6785162c');t.addColorStop(1,'#abc65a00')
          c.fillStyle=t;c.beginPath()
          c.moveTo(x-a,y-100);c.bezierCurveTo(x+a,y-20,x-a,y+75,x+12,y+106)
          c.bezierCurveTo(x-16,y+38,x+a*2,y+5,x+a,y-100);c.fill()
        }
      }else{
        for(let i=0;i<26;i++){
          c.save();c.translate(random()*w,random()*h*.28);c.rotate(random()*2)
          c.fillStyle=i%3?'#ffc87917':'#0c02005b';c.fillRect(-18,-25,36,50);c.restore()
        }
      }
      sprinkle(c,w,h,7300,'#fffff30f','#22120913')
    })
    add(new T.CylinderGeometry(r,base,top-16,64,1,true),basic(0xffffff,{map:drink}),0,(top+16)/2)
    disk(r,top,finish(matcha?0x91a348:0x6b2f0c,.19))
    ring(r-.8,top,.81,finish(matcha?0xd7de99:0xcc762b,.35))
    const skin=basic(0xffffff,{map:map(768,420,reflections),...translucent,side:T.DoubleSide})
    add(new T.CylinderGeometry(43,37,h-8,64,1,true),skin,0,(h+8)/2).renderOrder=4
    lathe([[33,5.4],[36,6],[37,8],[37.4,16],[35,16]],rim).renderOrder=3
    ring(36,7,1.45,rim).renderOrder=5
    ring(42,h,1.43,rim).renderOrder=5
    ring(42,h+.94,.43,basic(0xfff9e9,{...translucent,opacity:.72})).renderOrder=6
    const ice=new T.BoxGeometry(1,1,1,4,4,4)
    const {position,normal}=ice.attributes,colors=[]
    for(let i=0;i<position.count;i++){
      const p=new T.Vector3().fromBufferAttribute(position,i)
      for(const axis of ['x','y','z'])if(Math.abs(p[axis])===.25)p[axis]*=1.56
      const edge=p.clone().clampScalar(-.36,.36),n=p.sub(edge).normalize()
      edge.addScaledVector(n,.14)
      position.setXYZ(i,edge.x,edge.y,edge.z);normal.setXYZ(i,n.x,n.y,n.z)
      const clarity=.42*(edge.y+.5)+.29*Math.max(0,n.y)+.15*random()
      colors.push(.34+.62*clarity,.19+.76*clarity,.12+.82*clarity)
    }
    ice.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const cubes=new T.InstancedMesh(ice,finish(0xf6fbff,.13,.04,{transparent:true,opacity:.53,vertexColors:true}),8)
    const form=new T.Object3D()
    for(let i=0;i<8;i++){
      const a=i*tau/7,r=i===7?0:25
      form.position.set(r*Math.sin(a),top+random()*4,r*Math.cos(a))
      form.rotation.set(random()-.5,a+random()*.5,random()-.5)
      form.scale.set(18+random()*3,17+random()*3,19+random()*3)
      form.updateMatrix();cubes.setMatrixAt(i,form.matrix)
    }
    cubes.renderOrder=2;table.add(cubes)
    const straw=lathe([[2.85,-7],[2.85,46],[2,46],[2,37],[0,37]],finish(matcha?0xe2ccaa:0x2c241d,.53))
    straw.position.set(16,top,-24);straw.rotation.z=-.31
  }
  function latte(){
    saucer(76)
    shadow(1,7.28,0,86,86)
    lathe([[0,7],[24,7],[26,8],[26,11],[32,14],[39,22],[44,33],[47,48],[48,68],[47.5,73],[46,74],[44.3,73],[44,70],[43,63],[0,59]],china)
    handle(china,45,47,4.1)
    const crema=map(512,512,(c,w,h)=>{
      const g=c.createRadialGradient(232,222,25,256,256,256)
      ;['#d39556','#b8692a','#b06223','#daa05f','#915123'].forEach((col,i)=>g.addColorStop([0,.68,.91,.98,1][i],col))
      c.fillStyle=g;c.fillRect(0,0,w,h)
      c.translate(256,266);c.rotate(-.21)
      for(let i=0;i<6;i++){
        c.strokeStyle=i%2?'#fff2c964':'#7e340f60';c.lineWidth=1+random()*3
        c.beginPath();c.arc(3,-11,209+i*6,i*.97,i*.97+2.8);c.stroke()
      }
      c.fillStyle='#fff6df'
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1)
        for(let i=0;i<8;i++){
          const y=141-31*i,r=186-i*17
          c.beginPath();c.moveTo(0,y)
          c.bezierCurveTo(r*.51,y+7,r*.99,y-40,r,y-139+10*i)
          c.bezierCurveTo(r*.81,y-49+i*2,r*.45,y-10,0,y-19)
          c.fill()
          c.strokeStyle='#985320';c.lineWidth=5
          c.beginPath();c.moveTo(7,y+1)
          c.bezierCurveTo(r*.51,y+7,r*.99,y-40,r,y-139+10*i);c.stroke()
        }
        c.beginPath();c.moveTo(0,-94)
        c.bezierCurveTo(121,-167,41,-193,0,-153);c.fill()
        c.restore()
      }
      c.beginPath();c.moveTo(0,-105);c.quadraticCurveTo(-10,40,7,185)
      c.quadraticCurveTo(12,65,0,-105);c.fill()
      c.setTransform(1,0,0,1,0,0)
      sprinkle(c,w,h,24000,'#fffcec29','#753e1412')
      for(let i=0;i<550;i++){
        const a=random()*tau,d=219+random()*36
        c.fillStyle=i%2?'#5422036b':'#fff4ca73'
        c.beginPath();c.arc(256+d*Math.cos(a),256+d*Math.sin(a),.4+random()**3*2.4,0,tau);c.fill()
      }
    })
    disk(44.4,69.9,basic(0xffffff,{map:crema}))
  }

  function tea(){
    saucer(72)
    shadow(1,7.25,0,80,80)
    const rim=glass()
    const crystal=finish(0xe3efed,.13,.12,{...translucent,opacity:.13,side:T.DoubleSide})
    lathe([[0,7.45],[28,7.45],[30,10],[32,16],[38,26],[42,43],[44,77],[42,77],[40,44],[36,28],[30,18],[27,12],[0,12]],crystal).renderOrder=4
    ring(43,77,1.4,rim).renderOrder=5
    ring(29,10,2,rim).renderOrder=5
    handle(rim,40,46,3.5)
    const amber=map(256,160,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      ;['#ffc665','#c86717','#8d3808','#853007','#b54508','#eb8317'].forEach((col,i)=>g.addColorStop([0,.07,.32,.74,.92,1][i],col))
      c.fillStyle=g;c.fillRect(0,0,w,h)
      const glow=c.createRadialGradient(215,100,4,215,100,54)
      glow.addColorStop(0,'#f7b2297f');glow.addColorStop(1,'#e89b2900')
      c.fillStyle=glow;c.fillRect(0,0,w,h)
    })
    lathe([[26,12.4],[30,19],[36,29],[39.8,45],[41.2,64]],basic(0xffffff,{map:amber,transparent:true,opacity:.86,side:T.DoubleSide})).renderOrder=2
    disk(41.1,64,finish(0xa24a0a,.16,0,{transparent:true,opacity:.76})).renderOrder=3
    ring(40.5,64.2,.65,finish(0xf2ac4f,.23))
    const bag=add(new T.ConeGeometry(18,33,4),finish(0xa07448,.83),-8,48,10)
    bag.rotation.z=.29;bag.rotation.y=.52
    curve([[-13,63,10],[-18,70,20],[-22,77,34],[-23,78,38],[-24,76,40],[-24,54,40]],.65,finish(0xefe4cb,.7))
    const tag=map(144,184,(c,w,h)=>{
      c.fillStyle='#354335';c.fillRect(0,0,w,h)
      c.strokeStyle='#ecd497';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18)
      c.fillStyle='#ecd497'
      for(const s of [-1,1]){
        c.beginPath();c.ellipse(72+19*s,92,12,31,.54*s,0,tau);c.fill()
      }
    })
    const label=add(new T.PlaneGeometry(18,23),basic(0xffffff,{map:tag,side:T.DoubleSide}),-24,43,40)
    label.rotation.y=-.56
  }

  // Polished silver catches the room as a thin highlight along the handle.
  function utensil(spoon){
    const silver=finish(0xe2d8bd,.25,.72)
    const group=new T.Group()
    table.add(group)
    group.position.set(spoon?61:51,spoon?2.05:14,10);group.rotation.y=.18;group.rotation.x=spoon?0:-.035
    const stem=lathe([[0,0],[3,0],[4,3],[3,16],[2.2,62],[1.8,77],[3,85]],silver,group)
    stem.rotation.x=-tau/4;stem.position.z=60;stem.scale.z=.46
    if(spoon){
      const bowl=add(new T.SphereGeometry(1,32,12,0,tau,tau/4,tau/4),silver,0,3,-40,group)
      bowl.scale.set(12,4.5,19)
      silver.side=T.DoubleSide
      shadow(62,.4,10,16,157,.18)
    }else{
      add(new T.BoxGeometry(13,1.8,9),silver,0,0,-28,group)
      const tine=new T.CylinderGeometry(1,.49,22,8)
      for(let i=0;i<4;i++){
        const prong=add(tine,silver,3.72*(i-1.5),1,-43,group)
        prong.rotation.x=tau/4-.1
      }
    }
  }
  function icecream(){
    shadow(5,.3,0,126,111)
    const rim=glass()
    lathe([[0,.68],[37,.68],[39,1],[38,3],[17,6],[9,11],[7,20],[7,34],[12,40],[22,44],[36,48],[46,55],[52,65],[54,80],[52,81],[50,66],[45,57],[36,51],[22,47],[0,43]],rim).renderOrder=3
    ring(53,81,1.45,rim).renderOrder=4
    ring(37,2,1,rim)
    const vanilla=map(320,192,(c,w,h)=>{
      c.fillStyle='#fff0cc';c.fillRect(0,0,w,h)
      sprinkle(c,w,h,7200,'#fffffb7a','#b770371c',3)
      sprinkle(c,w,h,116,'#fff9de92','#63380d70')
    })
    const cream=finish(0xffffff,.78,0,{map:vanilla})
    const scoop=new T.SphereGeometry(1,54,36)
    const p=scoop.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      const s=1+.03*Math.sin(11*x+3*y)*Math.cos(13*z+6*y)+.022*Math.sin(32*y+5*x)+.015*Math.cos(x*36+z*25)
      p.setXYZ(i,x*s,y*s,z*s)
    }
    scoop.computeVertexNormals()
    for(const [x,y,z,r] of [[-17,72,11,29],[17,76,-8,30],[-7,112,2,29]]){
      const ball=add(scoop,cream,x,y,z)
      ball.scale.set(r,r*.89,r);ball.rotation.y=x
    }
    const wafer=map(256,256,(c,w,h)=>{
      c.fillStyle='#e3a354';c.fillRect(0,0,w,h)
      for(const sign of [-1,1])for(let i=-18;i<18;i++){
        const y=i*32
        c.beginPath();c.moveTo(0,y);c.lineTo(w,y+sign*w);c.lineWidth=7;c.strokeStyle='#ac6525';c.stroke()
        c.beginPath();c.moveTo(0,y+4);c.lineTo(w,y+4+sign*w);c.lineWidth=4;c.strokeStyle='#ffd686';c.stroke()
      }
      sprinkle(c,w,h,4500,'#fff0a341','#83441833')
    })
    const biscuit=add(new T.CylinderGeometry(30,30,4,48),finish(0xffffff,.73,0,{map:wafer}),23,117,-22)
    biscuit.rotation.set(1.27,-.24,.35)
    const mint=finish(0x72973e,.7)
    for(const angle of [-.7,.56]){
      const leaf=add(new T.SphereGeometry(1,16,8),mint,-14+angle*7,137,5)
      leaf.scale.set(6,1,12);leaf.rotation.set(.4,-angle,.15)
    }
    utensil(true)
  }

  function cake(){
    saucer(90)
    shadow(-5,7.28,7,98,86,.32)
    const sponge=map(384,192,(c,w,h)=>{
      c.fillStyle='#f1c47f';c.fillRect(0,0,w,h)
      sprinkle(c,w,h,12600,'#fff3c655','#96542244',2)
      sprinkle(c,w,h,1230,'#fffadb4a','#964c1455',4)
    })
    const crumb=finish(0xffffff,.85,0,{map:sponge}),cream=finish(0xfff5df,.54)
    // The point faces the guest. The cut face shows the two berry layers.
    const profile=new T.Shape()
    profile.moveTo(-64,-25);profile.lineTo(27,-25)
    profile.quadraticCurveTo(44,11,22,47);profile.lineTo(-64,-25)
    const layers=new T.Group()
    layers.rotation.y=.32;table.add(layers)
    const geos=new Map()
    for(const [y,d,mat] of [[7,13,crumb],[20,11,cream],[31,13,crumb],[44,11,cream],[55,13,crumb],[68,6,cream]]){
      if(!geos.has(d)){
        const geo=new T.ExtrudeGeometry(profile,{depth:d-1.3,bevelThickness:.65,bevelSize:.52,bevelSegments:2,curveSegments:12})
        const uv=geo.attributes.uv
        for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+70)/146,(uv.getY(i)+50)/108)
        geos.set(d,geo)
      }
      const layer=add(geos.get(d),mat,0,y+.65,0,layers);layer.rotation.x=-tau/4
    }
    const berrySkin=map(256,144,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#ff6940');g.addColorStop(.48,'#db2220');g.addColorStop(1,'#960e0c')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<9;i++)for(let j=0;j<14;j++){
        const x=(j+.5*(i%2))*w/14,y=(i+.5)*h/9
        c.beginPath();c.ellipse(x,y,2.9,4.2,.19,0,tau);c.fillStyle='#7a0908a6';c.fill()
        c.beginPath();c.ellipse(x+1,y+1,1.4,2.2,.19,0,tau);c.fillStyle='#ffdd7b';c.fill()
      }
    })
    const fruit=finish(0xffffff,.4,0,{map:berrySkin})
    const berry=new T.SphereGeometry(1,32,18)
    const p=berry.attributes.position
    for(let i=0;i<p.count;i++){
      const n=1-.36*p.getY(i)
      p.setXYZ(i,p.getX(i)*n,p.getY(i),p.getZ(i)*n)
    }
    berry.computeVertexNormals()
    for(const [x,z,turn] of [[-14,7,.32],[10,15,-.15],[8,-10,.25]]){
      const f=add(berry,fruit,x,86,z,layers);f.scale.set(11.5,16,11.5);f.rotation.z=turn
    }
    const cut=finish(0xe74735,.58),pulp=finish(0xff9a7a,.62)
    const piece=new T.SphereGeometry(1,14,9)
    for(const y of [25,49])for(let i=0;i<4;i++){
      const x=-40+i*18+(y===25?5:0)
      const f=add(piece,cut,x,y,24.6,layers)
      f.scale.set(7.1+random(),6,1.2)
      const center=add(piece,pulp,x,y-1,25.74,layers)
      center.scale.set(5,4,.42)
    }
    const rosette=new T.SphereGeometry(1,48,16),pos=rosette.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
      const s=(1-.5*y)*(1+.14*Math.sin(Math.atan2(x,z)*8+4*y))
      pos.setXYZ(i,x*s+.14*y*y,y,z*s)
    }
    rosette.computeVertexNormals()
    for(const [x,z] of [[-34,16],[-4,18],[24,12],[23,-6],[19,-22]]){
      add(rosette,cream,x,79,z,layers).scale.set(8,9,8)
    }
    utensil(false)
  }
  if(key==='latte')latte()
  else if(key==='tea')tea()
  else if(key==='cake')cake()
  else if(key==='icecream')icecream()
  else iced(key==='matcha')
  return root
}
