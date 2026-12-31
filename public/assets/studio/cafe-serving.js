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
    const penumbra=add(new T.PlaneGeometry(r*5.4,r*2.38),
      basic(0x97837c,{map:shade,...translucent,opacity:.73}),52,.18,29)
    penumbra.rotation.set(-tau/4,-.51,0,'YXZ')
    penumbra.raycast=()=>{};penumbra.renderOrder=-2
    shadow(3,.3,0,r*2.95,r*2.85)
    const oak=map(256,256,(c,w,h)=>{
      c.fillStyle='#875432';c.fillRect(0,0,w,h)
      for(let i=0;i<310;i++){
        const x=random()*w-w/2,y=random()*h,lean=(y-88)*.17
        c.strokeStyle=i%3?'#46210b38':'#ffd69a40';c.lineWidth=.3+random()**2*2
        c.beginPath();c.moveTo(x,y)
        c.bezierCurveTo(x+30,y+lean,x+140,y-lean*.7,x+w,y-6);c.stroke()
      }
      sprinkle(c,w,h,11700,'#ffdeaa45','#401e0e44')
      c.translate(w/2,h/2)
      c.beginPath();c.arc(0,0,117,0,tau)
      c.lineWidth=2;c.strokeStyle='#4d2a16';c.stroke()
      c.beginPath();c.arc(0,0,115,0,tau)
      c.lineWidth=.92;c.strokeStyle='#efbb77';c.stroke()
    })
    lathe([[0,0],[r-3,0],[r-.7,1.1],[r,2.2],[r,3.8],[r-1,5],[r-2,5.18],[0,5]],finish(0x6c412a,.59))
    disk(r-1.5,5.21,finish(0xffffff,.64,0,{map:oak})).rotation.z=.52
    shadow(1,5.32,0,r*2.05,r*2.05)
  }
  function handle(mat,x,y,r){
    curve([[x,y+17,0],[x+14,y+20,0],[x+22,y+14,0],[x+21,y+1,0],[x+13,y-10,0],[x+2,y-16,0],[x-7,y-15,0]],r,mat)
  }

  // A small analytic reflection of the café windows and pendant lamp. It follows
  // the eye around the tumbler without a transmission pass or an extra camera.
  function reflections(top=0,matcha=false){
    return function surface(tex,shade,options={}){
      if(tex)tex.colorSpace=T.NoColorSpace
      const m=new T.ShaderMaterial({
        ...translucent,...options,
        uniforms:{image:{value:tex},level:{value:top},green:{value:matcha}},
        vertexShader:`
          varying vec3 pos,norm;
          varying vec2 st;
          varying float height;
          void main(){
            vec4 point=vec4(position,1.);
            vec3 n=normal;
            #ifdef USE_INSTANCING
              point=instanceMatrix*point;
              n=mat3(instanceMatrix)*n;
            #endif
            vec4 world=modelMatrix*point;
            pos=world.xyz;
            norm=normalize(mat3(modelMatrix)*n);
            st=uv;
            height=point.y;
            gl_Position=projectionMatrix*viewMatrix*world;
          }`,
        fragmentShader:`
          uniform sampler2D image;
          uniform float level;
          uniform bool green;
          varying vec3 pos,norm;
          varying vec2 st;
          varying float height;
          float strip(float x,float width){return 1.-smoothstep(.0,width,abs(x));}
          void main(){
            vec3 n=normalize(norm),eye=normalize(cameraPosition-pos);
            if(!gl_FrontFacing)n=-n;
            vec3 d=reflect(-eye,n);
            float edge=1.-clamp(dot(n,eye),0.,1.);
            float sky=strip(d.y+.08,.69);
            float west=strip(d.z+.24,.64)*smoothstep(.38,.84,-d.x);
            float line=strip(d.z+.29,.048)+strip(d.z-.13,.076)+strip(d.z+.69,.03);
            float sun=pow(max(0.,dot(d,normalize(vec3(-.6,.63,.43)))),28.);
            float lamp=pow(max(0.,dot(d,normalize(vec3(.55,.77,.12)))),46.);
            vec3 light=vec3(.76,.91,1.)*sky*west*(.52+line*1.42)
              +vec3(1.,.77,.45)*sky*(strip(d.z-.45,.17)+strip(d.z+.71,.12))*.54
              +vec3(1.,.91,.73)*(sun+lamp)*1.5;
            float spec=max(light.r,max(light.g,light.b));
            vec3 col;
            float alpha;
            ${shade}
            gl_FragColor=vec4(pow(max(col,vec3(0.)),vec3(2.2)),clamp(alpha,0.,1.));
            #include <colorspace_fragment>
          }`
      })
      m.map=tex
      return m
    }
  }

  function iced(matcha){
    coaster(52)
    if(!matcha){
      // A thin pool of light concentrated by the thick foot of the glass.
      const caustic=map(192,80,(c,w,h)=>{
        const field=c.createImageData(w,h)
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const u=(x-w/2)/w,v=(y-h/2)/h,i=4*(x+w*y)
          const falloff=Math.exp(-22*u*u)*(Math.exp(-25*v*v)*.35+Math.exp(-306*(v-.046*Math.sin(u*22))**2))
          field.data.set([255,134,36,Math.min(173,falloff*(64+random()*137))],i)
        }
        c.putImageData(field,0,0)
      })
      const spot=add(new T.PlaneGeometry(88,40),basic(0xffffff,
        {map:caustic,...translucent,blending:T.AdditiveBlending}),66,.46,17)
      spot.rotation.set(-tau/4,-.27,0,'YXZ');spot.renderOrder=-1;spot.raycast=()=>{}
    }
    seed=86617
    const top=matcha?129:143,h=top+14,base=13,r=40.65
    const surface=reflections(top,matcha)
    // The wall of the glass gathers clusters of droplets, with occasional
    // clear paths below the larger beads where they have run down the side.
    const dew=map(768,448,(c,w,h)=>{
      for(let i=0;i<75;i++){
        const x=w*random(),y=h*(.14+random()*.74),s=12+random()*44
        const cloud=c.createRadialGradient(x,y,0,x,y,s)
        cloud.addColorStop(0,'#bad0dc10');cloud.addColorStop(1,'#d0ecf000')
        c.fillStyle=cloud;c.fillRect(x-s,y-s,s*2,s*2)
      }
      for(let i=0;i<2600;i++){
        const x=4+(w-8)*random(),y=(.12+random()*.78)*h,a=.44+random()**8*3.25
        const length=a*(1+random()*.66)
        if(a>3.2&&random()>.77){
          c.clearRect(x-a,y-length*7,2*a,7*length)
          c.fillStyle='#d8eff51c';c.fillRect(x-a*.3,y-length*7,1,6*length)
        }
        c.beginPath();c.ellipse(x,y,a,length,0,0,tau);c.fillStyle='#100b079b';c.fill()
        c.beginPath();c.arc(x-.31*a,y-.44*length,.44*a,0,tau);c.fillStyle='#fffcedcc';c.fill()
        if(a>1){
          c.beginPath();c.ellipse(x,y,.74*a,length*.73,0,.4,2.3)
          c.lineWidth=.34*a;c.strokeStyle='#ffda9f99';c.stroke()
        }
      }
    })
    const skin=surface(dew,`
      vec4 bead=texture2D(image,st);
      float rim=pow(edge,3.);
      float haze=.035+.15*west*sky+.31*rim;
      vec3 reflection=light*(.48+.54*edge);
      alpha=haze+.37*spec+bead.a;
      col=(vec3(.39,.51,.57)*haze+reflection+bead.rgb*bead.a*1.43)/alpha;
    `)
    const side=add(new T.CylinderGeometry(42.6,37,h-7,88,1,true),skin,0,(h+7)/2)
    side.rotation.y=Math.PI;side.renderOrder=5
    const glint=surface(null,`
      float blue=strip(d.y+.16,.64);
      col=vec3(.38,.26,.16)+vec3(.74,.71,.68)*(.58*blue+.61*edge)+light*.83;
      alpha=.48+.34*edge+.31*spec;
    `)
    ring(41.78,h,.91,glint).renderOrder=6
    ring(41.18,h-.75,.34,glint).renderOrder=6
    ring(35.55,6.35,1.1,glint).renderOrder=6
    ring(36.2,12.6,.58,glint).renderOrder=6
    lathe([[33,5.4],[35,5.5],[36.9,7],[37.24,13.3]],surface(null,`
      float foot=height-5.;
      float caustic=strip(foot-2.-.52*d.z,1.5)+.7*strip(foot-5.-d.x,.85);
      vec3 tint=green ? vec3(.78,.68,.44) : vec3(.87,.36,.056);
      col=vec3(.15,.067,.02)+caustic*tint*(.87+.55*west)+light+vec3(.35)*edge;
      alpha=.82;
    `)).renderOrder=4

    const drink=map(512,300,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      const tones=matcha?[[0,'#78893d'],[.13,'#536921'],[.33,'#899f49'],[.52,'#c5ce8c'],[.71,'#eee9bf'],[.97,'#fff5dc'],[1,'#d3c6a2']]:
        [[0,'#ac480b'],[.042,'#652003'],[.19,'#611c01'],[.38,'#370901'],[.68,'#140705'],[.9,'#200804'],[.98,'#441207'],[1,'#812900']]
      for(const [stop,col] of tones)g.addColorStop(stop,col)
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<55;i++){
        const x=random()*w,y=h*(.12+random()*.48),a=random()*27+5
        const t=c.createLinearGradient(0,y-78,0,y+100)
        t.addColorStop(0,'#7a831100')
        t.addColorStop(.55,matcha?(i%3?'#63851638':'#ffffd028'):(i%3?'#ec60150c':'#11040324'))
        t.addColorStop(1,'#abc65a00')
        c.fillStyle=t;c.beginPath()
        c.moveTo(x-a,y-78);c.bezierCurveTo(x+a,y-20,x-a,y+75,x+12,y+103)
        c.bezierCurveTo(x-16,y+38,x+a*2,y+5,x+a,y-78);c.fill()
      }
      sprinkle(c,w,h,5400,'#fffff30d','#22120913')
    })
    const liquid=surface(drink,`
      vec3 base=texture2D(image,st).rgb;
      float bottom=strip(st.y,.083);
      float bloom=pow(max(0.,dot(n,vec3(-.87,.0,.49))),3.);
      float warm=pow(max(0.,dot(n,vec3(.8,.0,.6))),3.);
      float amber=green ? 0. : (.13+.4*bloom+.88*warm)*(.64+bottom*.38+edge*.4);
      float depth=smoothstep(.74,1.,st.y);
      col=base+vec3(.64,.26,.015)*(amber+edge*edge)*(.13+smoothstep(.57,1.,st.y)+bottom*.87);
      if(green)col=base*(.72+.3*bloom+.08*edge);
      alpha=1.-depth*(green?.11:.44);
    `,{side:T.DoubleSide,depthWrite:true})
    const body=add(new T.CylinderGeometry(r,35.26,top-base,88,1,true),liquid,0,(top+base)/2)
    body.rotation.y=Math.PI;body.renderOrder=3

    // The tint beneath the ice comes from the drink, even when seen from above.
    disk(r-1.83,top-35,basic(matcha?0x6c8136:0x381308))
    // Coffee at the surface clings to the glass as a broken meniscus.
    const crema=map(384,384,(c,w,h)=>{
      c.fillStyle=matcha?'#6e8534':'#3a1204';c.fillRect(0,0,w,h)
      c.translate(w/2,h/2)
      for(let i=0;i<82;i++){
        const a=random()*tau,d=179+random()*12
        c.beginPath();c.arc(0,0,d,a,a+random()*.8)
        c.lineWidth=random()*3+.5;c.strokeStyle=matcha?'#dee2a255':'#c77d3047';c.stroke()
      }
      for(let i=0;i<1150;i++){
        const a=random()*tau,d=189-random()**4*18-8*(.5+.5*Math.sin(a*7))
        c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,.4+random()**5*3,0,tau)
        c.strokeStyle=matcha?'#eff2c6b7':'#ebb868ad';c.lineWidth=1.1;c.stroke()
      }
    })
    disk(r+.2,top,surface(crema,`
      col=texture2D(image,st).rgb+light*.44+(green?vec3(.0):vec3(.16,.05,.0));
      alpha=green?.97:.74;
    `)).renderOrder=2
    ring(r-.06,top+.21,.52,glint).renderOrder=4
    // Softened corners and trapped air catch the window on small opposing facets.
    const frost=map(192,192,(c,w,h)=>{
      const g=c.createRadialGradient(93,89,2,93,89,125)
      g.addColorStop(0,'#0d0d0d');g.addColorStop(.62,'#323232');g.addColorStop(1,'#d4d4d4')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<11;i++){
        const x=w*random(),y=h*random()
        c.beginPath();c.moveTo(x,y)
        for(let j=0;j<5;j++)c.lineTo(x+9*j+random()*6,y+12*j+random()*8)
        c.lineWidth=.6+random()*2;c.strokeStyle='#ffffff68';c.stroke()
        for(let j=0;j<19;j++){
          c.beginPath();c.arc(x+28*random(),y+30*random(),.8+random()**4*4,0,tau)
          c.strokeStyle='#ffffff99';c.lineWidth=1.3;c.stroke()
        }
      }
    })
    const ice=new T.BoxGeometry(1,1,1,8,8,8)
    const {position,normal}=ice.attributes
    for(let i=0;i<position.count;i++){
      const p=new T.Vector3().fromBufferAttribute(position,i)
      const core=p.clone().clampScalar(-.32,.32),n=p.sub(core).normalize()
      const wave=.023*Math.sin(core.x*20+core.y*12)*Math.cos(core.z*13)
      core.addScaledVector(n,.18+wave)
      position.setXYZ(i,core.x,core.y,core.z)
      normal.setXYZ(i,n.x+.17*Math.sin(17*core.z),n.y+wave*7,n.z+.13*Math.sin(21*core.y))
    }
    const crystal=surface(frost,`
      float bubbles=texture2D(image,st).r;
      float wet=smoothstep(-5.,6.,height-level);
      vec3 tint=green ? vec3(.33,.43,.11) : vec3(.46,.17,.023);
      vec3 inner=mix(tint,vec3(.68,.46,.27),wet);
      float glimmer=strip(d.y+.29,.11)+strip(d.y-.57,.12);
      float cool=strip(d.z+.03,.3)*.41+strip(d.y-.4,.63)*.22;
      col=inner*.57+vec3(1.,.95,.92)*(cool*.72+glimmer*.53+edge*.34+bubbles*.53)+light*.93;
      alpha=.36+.26*edge+.25*spec+.13*bubbles;
    `,{depthWrite:true})
    const cubes=new T.InstancedMesh(ice,crystal,15),form=new T.Object3D()
    for(let i=0;i<15;i++){
      const low=i<7,a=i*tau/7+(low?.5:0)+random()*.15,radius=i===14?1:22+random()*4
      form.position.set(radius*Math.sin(a),top-(low?20:4)+random()*7-3,radius*Math.cos(a))
      form.rotation.set(random()*1.38-.69,a+random()*.7,random()-.5)
      form.scale.set(18+random()*4,16+random()*5,17+random()*4)
      form.updateMatrix();cubes.setMatrixAt(i,form.matrix)
    }
    cubes.renderOrder=1;table.add(cubes)
    const straw=lathe([[2.68,-38],[2.68,63],[2.23,63],[2.23,50],[0,50]],finish(matcha?0xe2ccaa:0x201d1b,.21,.21))
    straw.position.set(13,top,-24);straw.rotation.z=-.21
  }
  // A single gently domed surface carries the bubbles and garnish.
  function foam(r,level,rise){
    const cap=map(256,256,(c,w,h)=>{
      const tint=c.createRadialGradient(105,108,30,128,128,128)
      tint.addColorStop(0,'#fff8e6');tint.addColorStop(.87,'#f5e6c9')
      tint.addColorStop(1,key==='beer'?'#e4c68b':'#af652e')
      c.fillStyle=tint;c.fillRect(0,0,w,h)
      sprinkle(c,w,h,4400,'#fffaf78f','#98643021')
      for(let i=0;i<360;i++){
        const a=random()*tau,d=127*(1-random()**3)
        c.beginPath();c.arc(128+d*Math.cos(a),128+d*Math.sin(a),.35+random()**6*3,0,tau)
        c.strokeStyle='#ab72353c';c.stroke()
      }
      c.translate(128,128)
      if(key==='mocha'||key==='macchiato'){
        c.rotate(.49)
        c.strokeStyle=key==='mocha'?'#4b210c':'#c87320'
        for(let axis=0;axis<(key==='mocha'?1:2);axis++){
          c.rotate(tau/4)
          for(let x=-113;x<128;x+=32){
            c.lineWidth=4+random()*5;c.beginPath();c.moveTo(x,-130)
            c.bezierCurveTo(x+12,10,x-11,-7,x+6,130);c.stroke()
          }
        }
      }else if(key==='contrarian'){
        // Three coffee beans, one turned against the grain.
        for(const [x,y,a] of [[-36,-11,.6],[15,-33,.6],[19,25,-.84]]){
          c.save();c.translate(x,y);c.rotate(a)
          c.beginPath();c.ellipse(0,0,15,22,0,0,tau);c.fillStyle='#42200c';c.fill()
          c.beginPath();c.moveTo(-3,-21);c.bezierCurveTo(8,3,-7,-3,1,22)
          c.strokeStyle='#c89059';c.lineWidth=3;c.stroke();c.restore()
        }
      }else if(key!=='beer'){
        c.resetTransform()
        sprinkle(c,w,h,1600,'#9a602ea6','#4f2513dc',3)
        c.translate(128,128)
        for(let i=0;i<1100;i++){
          const a=random()*tau,r=105*random()
          c.fillRect(Math.cos(a)*r,Math.sin(a)*r,1+random()*3,1+random()*3)
        }
      }
    })
    const head=new T.RingGeometry(0,r,56,9),p=head.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),d=(x*x+y*y)/(r*r)
      p.setZ(i,rise*(1-d*d)+.32*Math.sin(.21*x)*Math.cos(.29*y))
    }
    head.computeVertexNormals()
    add(head,finish(0xffffff,.72,0,{map:cap}),0,level).rotation.x=-tau/4
  }
  // Layered espresso, a pale ale and red wine share the window reflections
  // of the iced drinks. No scene copy or transmission pass is needed.
  function pour(){
    const wine=key==='wine',beer=key==='beer',signature=key==='contrarian'
    const [base,r,h]=wine?[39,32,215]:beer?[29,40,166]:signature?[32,39,127]:key==='macchiato'?[30,37,148]:[37,42,95]
    const level=wine?157:h-(beer?2:5)
    coaster(51)
    const surface=reflections(level)
    const dew=map(384,256,(c,w,h)=>{
      if(wine)return
      for(let i=0;i<510;i++){
        const x=random()*w,y=h*(.19+.72*random()),r=.38+random()**6*1.8
        c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle='#250d0652';c.fill()
        c.fillStyle='#fff8dc99';c.fillRect(x-r*.6,y-r,r,r)
      }
    })
    const clear=surface(dew,`
      vec4 bead=texture2D(image,st);
      float rim=pow(edge,2.8);
      float stroke=strip(d.z-.48,.045)+strip(d.z+.68,.086);
      vec3 shine=light*(.45+.4*edge)+vec3(.8,.69,.58)*stroke*.27;
      alpha=.04+.28*rim+.46*spec+.22*stroke+bead.a;
      col=(vec3(.56,.63,.63)*(.04+.28*rim)+shine+bead.rgb*bead.a)/alpha;
    `,{side:T.DoubleSide})
    const rim=surface(null,`
      col=vec3(.42,.35,.31)+vec3(.78,.76,.71)*(.46*sky+.5*edge)+light;
      alpha=.6+.23*edge+.3*spec;
    `)
    const vessel=wine?
      [[0,5.4],[37,5.4],[39,6.7],[37,8],[14,11],[8,13],[4,18],[3,29],[3,95],[4,101],[7,106],[17,110],
       [27,114],[36,120],[43,130],[46,142],[46,154],[44,167],[40,183],[35,201],[r,h]]:
      [[0,5.4],[base-2,5.4],[base,7],[base,14],[r,h]]
    const wall=lathe(vessel,clear)
    wall.renderOrder=4
    // Lathe UVs count profile segments. Keep droplets proportional to the actual height.
    if(!wine){
      const {position,uv}=wall.geometry.attributes
      for(let i=0;i<uv.count;i++)uv.setY(i,position.getY(i)/h)
    }
    ring(r,h,.95,rim).renderOrder=5
    ring(base-.9,6.9,1.1,rim).renderOrder=5
    if(!wine)ring(base-.4,13,.7,rim).renderOrder=5
    const tones=wine?[[0,'#911322'],[.16,'#550516'],[.68,'#25010d'],[1,'#6b0312']]:
      beer?[[0,'#fff5db'],[.12,'#eddaac'],[.14,'#ffe6a0'],[.17,'#e88406'],[.49,'#b75403'],[.94,'#f59b05'],[1,'#ffcf4e']]:
      signature?[[0,'#fff3dc'],[.16,'#edcda0'],[.18,'#b3662c'],[.24,'#3d1105'],[.47,'#270c06'],[.49,'#803714'],[.57,'#d39c6a'],[.8,'#ffe5b8'],[1,'#f3cf98']]:
      key==='macchiato'?[[0,'#fff7dd'],[.1,'#f1d395'],[.14,'#7e3408'],[.3,'#b96219'],[.68,'#f8deaa'],[.93,'#ffe7be'],[1,'#ad581a']]:
      [[0,'#fff3de'],[.25,'#f1d5b1'],[.29,'#ba6d37'],[.38,'#3d1003'],[.87,'#180904'],[1,'#7c3507']]
    const shade=map(384,256,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,0,h)
      for(const [stop,color] of tones)g.addColorStop(stop,color)
      c.fillStyle=g;c.fillRect(0,0,w,h)
      if(beer)for(let i=0;i<630;i++){
        c.beginPath();c.arc(random()*w,random()*h,.25+random()**3*1.5,0,tau)
        c.strokeStyle='#fff7ce8c';c.lineWidth=.7;c.stroke()
      }
      sprinkle(c,w,h,4400,'#ffffff0f','#2408000e')
    })
    const liquid=surface(shade,`
      vec2 uv=st;
      uv.y+=.006*sin(st.x*31.416)+.004*cos(st.x*69.115);
      vec3 body=texture2D(image,uv).rgb;
      float glow=pow(max(0.,dot(n,vec3(-.87,.0,.49))),3.);
      col=body*(.78+.26*glow+.25*edge)+body*vec3(.5,.25,.08)*edge*edge;
      alpha=1.;
    `,{transparent:false,depthWrite:true})
    const radius=wine?44.3:r-1.8
    lathe(wine?[[0,111],[16,113],[26,117],[35,123],[41.4,132],[44.3,143],[44.6,153],[radius,level]]:
      [[base-1.5,13],[radius,level]],liquid)
    if(wine){
      disk(radius,level,surface(null,`
        float lip=smoothstep(.44,.5,distance(st,vec2(.5)));
        col=vec3(.22,.015,.054)+vec3(.17,.034,.035)*lip+light*.28;
        alpha=1.;
      `,{transparent:false,depthWrite:true}))
      ring(radius-.2,level+.15,.6,finish(0xb32a35,.12))
    }else foam(radius,level,beer?4.5:2.7)
  }
  function latte(){
    saucer(76)
    shadow(1,7.28,0,86,86)
    const cup=key==='latte'?china:finish(key==='mocha'?0x503327:key==='cappuccino'?0x436664:0xd3a675,.29)
    lathe([[0,7],[24,7],[26,8],[26,11],[32,14],[39,22],[44,33],[47,48],[48,68],[47.5,73],[46,74],[44.3,73],[44,70],[43,63],[0,59]],cup)
    handle(cup,45,47,4.1)
    if(key==='mocha'||key==='cappuccino')return foam(44.4,72,key==='mocha'?5:8)
    const crema=map(512,512,(c,w,h)=>{
      const g=c.createRadialGradient(232,222,25,256,256,256)
      const tones=key==='vanilla'?['#ecc186','#d09254','#c27c38','#e6b778','#a16730']:['#d39556','#b8692a','#b06223','#daa05f','#915123']
      tones.forEach((col,i)=>g.addColorStop([0,.68,.91,.98,1][i],col))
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
  if(['latte','cappuccino','mocha','vanilla'].includes(key))latte()
  else if(['contrarian','einspanner','macchiato','wine','beer'].includes(key))pour()
  else if(key==='tea')tea()
  else if(key==='cake')cake()
  else if(key==='icecream')icecream()
  else iced(key==='matcha')
  return root
}
