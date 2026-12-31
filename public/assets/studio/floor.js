// A small mirror pass gives the honed floor real, perspective-correct reflections.
window.hallFloor=function(T,scene,aggregate,wood){
 const buffer=new T.WebGLRenderTarget(368,238,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const mirror=new T.PerspectiveCamera()
 const material=new T.ShaderMaterial({
   uniforms:{aggregate:{value:aggregate},wood:{value:wood},reflection:{value:buffer.texture}},
   vertexShader:`
     varying vec3 point;
     varying vec4 clip;
     void main(){
       point=(modelMatrix*vec4(position,1.0)).xyz;
       gl_Position=clip=projectionMatrix*viewMatrix*vec4(point,1.0);
     }`,
   fragmentShader:`
     varying vec3 point;
     varying vec4 clip;
     uniform sampler2D aggregate,wood,reflection;
     float pulse(float p,float width,float blur){
       return 1.-smoothstep(width-blur,width+blur,abs(p));
     }
     float seam(float q){
       float d=abs(fract(q+.5)-.5);
       float aa=fwidth(q)+.0002;
       return (1.-smoothstep(.001,.0018+aa,d))*min(1.,.0035/aa);
     }
     void main(){
       vec2 p=point.xz;
       float light=smoothstep(-.65,.8,p.y);
       float dist=min(5.4-abs(p.x),10.8-abs(p.y));
       float portal=length(max(vec2(1.74-abs(p.x),abs(p.y)-.28),0.));
       dist=max(.0,min(dist,portal));
       float ao=.99-.32*exp(-dist*1.8)-.43*exp(-dist*22.);
       float tile=clamp(p.y*80.+.5,0.,1.);
       vec2 q=vec2(p.x/1.35,p.y/.9);
       vec2 board=vec2(p.x/.195,p.y/2.7+fract(floor(p.x/.195)*.381));
       float grout=seam(q.x)+seam(q.y);
       float joint=seam(board.x)+seam(board.y);
       vec3 stone=texture2D(aggregate,p*.37).rgb;
       vec3 oak=texture2D(wood,p*vec2(.72,.45)).rgb;
       vec3 albedo=mix(oak*vec3(.46,.43,.39)*(1.-joint*.46),stone*vec3(.94,.83,.71)*(1.-grout*.29),tile);
       vec2 v=p-vec2(0.,sign(p.y)*5.54);
       float pool=exp(-dot(v*v,vec2(.109,.05)));
       vec3 col=albedo*(.29+.22*light+.48*pool)*ao;
       // Diffused light broken up by the skylight mullions.
       vec2 sun=v+vec2(1.63,1.94);
       sun.x+=.37*sun.y;
       float pane=pulse(sun.x,2.12,.09)*pulse(sun.y,3.18,.12);
       vec2 grid=abs(fract(sun/1.06+.5)-.5);
       float web=.49+.51*smoothstep(.002,.101,min(grid.x,grid.y));
       col+=albedo*vec3(.88,.79,.66)*pane*web*light*ao;
       float fresnel=pow(1.-normalize(cameraPosition-point).y,3.);
       vec2 uv=.5+.5*clip.xy/clip.w*vec2(1.,-1.);
       uv+=vec2(stone.r-stone.b,stone.g-.47)*.018;
       vec2 b=vec2(.0035,.014)*(1.5-fresnel);
       vec3 r=vec3(0.);
       for(int i=-4;i<=4;i++){
         float k=float(i);
         r+=texture2D(reflection,uv+vec2(sin(k*5.7),k)*b).rgb*(5.-abs(k))*.04;
       }
       col=mix(col,r*ao, .113+.218*fresnel);
       gl_FragColor=vec4(col,1.);
       #include <colorspace_fragment>
     }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(10.81,21.61),material)
 mesh.rotation.x=-Math.PI/2;scene.add(mesh)
 function reflect(renderer,camera){
   mirror.copy(camera)
   mirror.position.y=-camera.position.y
   mirror.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
   mesh.visible=false
   renderer.setRenderTarget(buffer)
   renderer.render(scene,mirror)
   renderer.setRenderTarget(null)
   mesh.visible=true
 }
 return {mesh,reflect,dispose:()=>buffer.dispose()}
}
