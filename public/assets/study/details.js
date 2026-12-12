export function details({T,scene,box,wood,brass,texture,hit}){
  const pages=new T.MeshStandardMaterial({map:texture(32,128,c=>{
    for(let i=0;i<128;i++){
      c.fillStyle='hsl(38,38%,'+(63+(i*19)%26)+'%)'
      c.fillRect(0,i,32,1)
    }
  })})
  let y=.012
  const stack=[
    ['#502827','POLITICAL ECONOMY',.395,.066,-.07],
    ['#2b433e','THEORY OF THE FIRM',.365,.058,.03],
    ['#96582f','STRATEGY',.361,.048,-.042],
    ['#21324d','ENTREPRENEURSHIP',.326,.053,.135]
  ]
  for(const [color,title,w,h,a] of stack){
    const g=hit(new T.Group(),'library')
    scene.add(g)
    g.position.set(.71+a*.11,y+h/2,-2.70)
    g.rotation.y=a
    const d=w*.61
    const cover=new T.MeshStandardMaterial({color})
    const spine=new T.MeshStandardMaterial({map:texture(768,104,(c,width,height)=>{
      c.fillStyle=color;c.fillRect(0,0,width,height)
      c.fillStyle='#edc57e';c.font='bold 33px Georgia';c.textAlign='center';c.textBaseline='middle'
      c.fillText(title,width/2,height/2)
      for(const x of [36,46,93,675,722,732])c.fillRect(x,0,4,height)
      const shine=c.createLinearGradient(0,0,0,height)
      shine.addColorStop(0,'#0009');shine.addColorStop(.25,'#fff3');shine.addColorStop(.8,'#0001');shine.addColorStop(1,'#0008')
      c.fillStyle=shine;c.fillRect(0,0,width,height)
    })})
    box(0,0,0,w-.009,h-.009,d-.009,pages,g)
    for(const s of [-1,1])box(0,s*(h-.005)/2,0,w,.005,d,cover,g)
    box(0,0,d/2,w,h,.008,[cover,cover,cover,cover,spine,cover],g)
    y+=h
  }

  const stereo=hit(new T.Group(),'jazz')
  stereo.position.set(-2.95,0,-2.15);scene.add(stereo)
  const rubber=new T.MeshStandardMaterial({color:0x131215,roughness:.68})
  const cone=new T.MeshStandardMaterial({color:0x504a40,roughness:.89})
  const nickel=new T.MeshStandardMaterial({color:0xbbb8ae,metalness:.65,roughness:.26})
  const black=new T.MeshStandardMaterial({color:0x101018,roughness:.22,metalness:.4})
  function disc(x,y,z,r,h,m,front=false,inner=r){
    const disk=new T.Mesh(new T.CylinderGeometry(inner,r,h,48),m)
    disk.position.set(x,y,z)
    if(front)disk.rotation.x=Math.PI/2
    stereo.add(disk)
  }
  const shell=new T.MeshStandardMaterial({color:0xf2eadd,roughness:.45})
  const amber=new T.MeshBasicMaterial({color:0xff9f42})
  const casework=(x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m,stereo)
  // A low slatted console with a recessed bay of LPs.
  for(const x of [-.76,.76])for(const z of [-.288,.288])disc(x,.1,z,.021,.187,black)
  for(const h of [.201,.781])casework(0,h,0,1.74,.042,.76,wood)
  for(const x of [-.852,-.277,.852])casework(x,.49,0,.036,.54,.74,wood)
  casework(0,.49,-.364,1.71,.54,.018,rubber)
  casework(.287,.49,.322,1.084,.53,.03,black)
  const slats=new T.InstancedMesh(new T.BoxGeometry(.018,.525,.041),wood,40)
  const matrix=new T.Matrix4()
  for(let i=0;i<40;i++)slats.setMatrixAt(i,matrix.makeTranslation(-.239+i*.027,.49,.354))
  slats.castShadow=slats.receiveShadow=true
  stereo.add(slats)
  const sleeves=texture(512,512,c=>{
    const palette=['#d85d31','#ddd5bb','#153a47','#9f7135','#29272a','#a8987f']
    c.fillStyle='#120e0d';c.fillRect(0,0,512,512)
    for(let i=0;i<32;i++){
      c.fillStyle=palette[(i*7+Math.floor(i/5)*3)%6]
      c.fillRect(i*16,7*Math.abs(Math.sin(i)),14,512)
      c.fillStyle=i%3?'#171717':'#fff9da'
      c.fillRect(i*16+4,88,5,90+i%6*29)
      c.fillRect(i*16+4,452,6,26)
    }
  })
  const lp=new T.MeshStandardMaterial({map:sleeves})
  casework(-.583,.471,.038,.49,.498,.53,[black,black,black,black,lp,black])
  // Soft-edged ceramic monitors with a single coaxial driver.
  const shape=new T.Shape()
  shape.moveTo(-.131,-.251)
  shape.lineTo(.131,-.251).quadraticCurveTo(.178,-.251,.178,-.204)
  shape.lineTo(.178,.204).quadraticCurveTo(.178,.251,.131,.251)
  shape.lineTo(-.131,.251).quadraticCurveTo(-.178,.251,-.178,.204)
  shape.lineTo(-.178,-.204).quadraticCurveTo(-.178,-.251,-.131,-.251)
  const cabinet=new T.ExtrudeGeometry(shape,{depth:.36,bevelThickness:.013,bevelSize:.013,bevelSegments:4,curveSegments:6})
  for(const x of [-.624,.624]){
    casework(x,.818,0,.31,.032,.319,black)
    const monitor=new T.Mesh(cabinet,shell)
    monitor.position.set(x,1.098,-.18)
    monitor.castShadow=monitor.receiveShadow=true
    stereo.add(monitor)
    disc(x,1.14,.195,.155,.012,nickel,true)
    disc(x,1.14,.201,.147,.012,rubber,true)
    disc(x,1.14,.208,.122,.014,cone,true,.082)
    disc(x,1.14,.219,.048,.014,black,true,.035)
    disc(x,1.14,.226,.025,.006,brass,true)
    disc(x,.893,.196,.006,.005,amber,true)
  }
  casework(0,.86,0,.75,.116,.66,black)
  casework(0,.867,.331,.75,.102,.012,nickel)
  casework(0,.958,0,.748,.08,.69,shell)
  disc(.274,.868,.352,.039,.04,black,true)
  disc(-.31,.869,.338,.006,.004,amber,true)
  disc(0,1.03,0,.318,.064,black)
  disc(0,1.076,0,.319,.014,nickel)
  disc(0,1.09,0,.313,.016,black)
  const grooves=texture(512,512,c=>{
    c.fillStyle='#15141a';c.fillRect(0,0,512,512)
    for(let r=84;r<256;r+=2){
      c.strokeStyle=r%30===0?'#111015':'#39353b';c.beginPath();c.arc(256,256,r,0,Math.PI*2);c.stroke()
    }
  })
  const vinyl=new T.Mesh(new T.CircleGeometry(.309,80),new T.MeshStandardMaterial({map:grooves,bumpMap:grooves,bumpScale:.0003,roughness:.27}))
  vinyl.rotation.x=-Math.PI/2;vinyl.position.y=1.099;stereo.add(vinyl)
  disc(0,1.1,0,.092,.004,brass);disc(0,1.104,0,.067,.005,cone);disc(0,1.115,0,.008,.026,nickel)
  disc(.293,1.09,-.25,.047,.1,black)
  disc(.293,1.145,-.25,.038,.014,brass)
  const arm=new T.CatmullRomCurve3([[.326,1.132,-.318],[.293,1.132,-.25],[.235,1.132,.02],[.18,1.119,.093]].map(p=>new T.Vector3(...p)))
  stereo.add(new T.Mesh(new T.TubeGeometry(arm,24,.007,8,false),nickel))
  box(.18,1.114,.093,.025,.026,.051,rubber,stereo).rotation.y=-.58
}
