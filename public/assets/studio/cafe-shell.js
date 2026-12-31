// The counter stays on the far wall as the visitor moves between the window and the booth.
window.makeCafeShell=function({T,scene,grain,room,glass}){
  const plane=new T.PlaneGeometry()
  function mesh(geo,material,x,y,z){
    const m=new T.Mesh(geo,material)
    m.position.set(x,y,z);scene.add(m)
    return m
  }
  function panel(material,x,y,z,w,h,rx,ry,key){
    const m=mesh(plane,material,x,y,z)
    m.scale.set(w,h,1);m.rotation.set(rx,ry,0)
    if(key)m.userData.cafe=key
  }
  function texture(w,h,paint){
    const image=document.createElement('canvas')
    image.width=w;image.height=h
    paint(image.getContext('2d'),w,h)
    const map=new T.CanvasTexture(image)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return map
  }
  const backdrop=texture(1254,645,(c,w,h)=>{
    c.drawImage(room,418,0,1254,645,0,0,w,h)
  })
  panel(new T.MeshBasicMaterial({map:backdrop}),1.01,.66,-3.54,4.98,2.8,0,0,'counter')
  panel(glass,-2.075,.66,-3.54,1.19,2.8,0,0,'window')
  panel(glass,-2.67,.66,-.145,6.79,2.8,0,Math.PI/2,'window')

  // Match the direction of the boards to the floor under the photographed counter.
  // The origin of the floor canvas is the front-left corner. One metre is 300 pixels.
  const parquet=texture(1851,2037,(c,w,h)=>{
    let seed=621
    const random=()=> (seed=seed*16807%2147483647)/2147483647
    for(let y=0;y<h;y+=54){
      for(let x=-Math.round(random()*620);x<w;){
        const len=501+Math.round(random()*275)
        const start=Math.floor(random()*.2*grain.width),srcY=2+Math.floor(random()*.417*grain.height)
        c.drawImage(grain,start,srcY,grain.width*.78,grain.height*.069,x,y,len,54)
        c.fillStyle='rgba(29,13,7,'+(.15+.20*random())+')';c.fillRect(x,y,len,54)
        c.fillStyle='#1a0a0685';c.fillRect(x,y,len,1);c.fillRect(x,y,1,54)
        c.fillStyle='#ffdc9f20';c.fillRect(x,y+1,len,1)
        x+=len
      }
    }
    function wash(x,y,a,b,angle,inner,outer){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(a,b)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,inner);g.addColorStop(1,outer)
      c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    // Grazing daylight and pools of amber from the counter and the two paper pendants.
    c.globalCompositeOperation='screen'
    wash(127,850,420,1575,0,'#dd95664d','#ecaf7500')
    for(const y of [337,1029,1682])wash(221,y,1230,236,.34,'#ffb36d54','#e5a05500')
    wash(988,26,355,128,0,'#ea8f424a','#dc792700')
    wash(1372,50,49,296,0,'#dd7e2b65','#da7c2700')
    for(const x of [437,1415])wash(x,1590,286,332,0,'#f5923829','#e48a3100')
    c.globalCompositeOperation='source-over'
    for(const [offset,extent,axis] of [[0,90,0],[w,-119,0],[0,85,1],[h,-174,1]]){
      const g=axis?c.createLinearGradient(0,offset,0,offset+extent):c.createLinearGradient(offset,0,offset+extent,0)
      g.addColorStop(0,'#0e0503d8');g.addColorStop(.3,'#17090654');g.addColorStop(1,'#16090100')
      c.fillStyle=g;c.fillRect(0,0,w,h)
    }
    wash(925,1870,934,209,0,'#0e0503e9','#10060200')
    wash(936,1094,386,196,.29,'#160a06ae','#0f090500')
    wash(801,1062,157,155,0,'#070301fa','#0c050100')
  })
  const floor=new T.MeshStandardMaterial({map:parquet,color:0x938f90,roughness:.48,envMapIntensity:.58})
  panel(floor,.415,-.74,-.145,6.172,6.792,-Math.PI/2,0,'floor')

  // Keep the first panorama uninterrupted to preserve the tower sightline.
  const walnut=texture(1024,512,(c,w,h)=>c.drawImage(grain,0,0,grain.width,grain.height*.49,0,0,w,h))
  const trim=new T.MeshStandardMaterial({map:walnut,color:0x846d60,roughness:.56})
  const ceiling=walnut.clone()
  ceiling.wrapS=ceiling.wrapT=T.RepeatWrapping;ceiling.repeat.set(2,4)
  const soffit=new T.MeshStandardMaterial({color:0x726052,map:ceiling,roughness:.86})
  panel(soffit,.415,2.06,-.145,6.172,6.792,Math.PI/2,0)
  const rails=[
    [-2.618,.66,-3.484,.106,2.8,.114],[-1.475,.66,-3.496,.072,2.8,.09],
    [-2.624,.66,-1.033,.092,2.8,.064],[-2.624,.66,1.10,.092,2.8,.064],
    [-2.59,.66,3.174,.16,2.8,.152], [3.436,.66,-3.495,.13,2.8,.094],
    [-2.587,-.686,-.145,.166,.108,6.79],[-2.075,-.686,-3.459,1.19,.108,.162],
    [-2.613,1.998,-.145,.114,.124,6.79],[-2.075,1.998,-3.48,1.19,.124,.12],
    [.415,2.01,-1.033,6.17,.10,.146],[.415,2.01,1.10,6.17,.10,.146]
  ]
  const frames=new T.InstancedMesh(new T.BoxGeometry(),trim,rails.length)
  const block=new T.Object3D()
  rails.forEach(([x,y,z,w,h,d],i)=>{
    block.position.set(x,y,z);block.scale.set(w,h,d);block.updateMatrix()
    frames.setMatrixAt(i,block.matrix)
  })
  scene.add(frames)

  // Weighted cast-iron foot and a tapered stem meet the underside of the walnut top.
  const profile=[[.298,0],[.30,.006],[.299,.015],[.292,.021],[.217,.028],[.127,.041],
    [.093,.054],[.072,.072],[.059,.099],[.05,.154],[.043,.521],[.046,.582],
    [.055,.615],[.087,.65],[.142,.667],[.178,.671],[.178,.699]]
  const base=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64)
  mesh(base,new T.MeshStandardMaterial({color:0x2d2420,roughness:.39,metalness:.59}),0,-.74,0)
}
