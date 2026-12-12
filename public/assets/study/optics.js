// Scene-linear lighting, contact occlusion, and a restrained edge pass before display.
export function optics(T,renderer,camera,scene,live){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const size=new T.Vector2()
 const buffer=new T.WebGLRenderTarget(1,1,{
   type:hdr?T.HalfFloatType:T.UnsignedByteType,
   depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
   samples:0
 })
 const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={source:{value:buffer.texture},depthMap:{value:buffer.depthTexture},
  pixel:{value:new T.Vector2()},clipRange:{value:new T.Vector2(camera.near,camera.far)},focal:{value:1}}
 const effect=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord;
 uniform sampler2D source,depthMap;
 uniform vec2 pixel,clipRange;
 uniform float focal;
 float distanceAt(vec2 uv){
   return clipRange.x*clipRange.y/(clipRange.y-texture2D(depthMap,uv).r*(clipRange.y-clipRange.x));
 }
 vec3 film(vec3 x){
   x=max(x,vec3(0.));
   vec3 shoulder=max(x-.64,0.);
   return min(x,vec3(.64))+shoulder/(1.+2.78*shoulder);
 }
 void main(){
   float z=distanceAt(coord);
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec2 dir=vec2(cos(jitter*3.14),sin(jitter*3.14));
   float ao=0.;
   for(int i=0;i<8;i++){
     float t=(float(i)+.6+jitter*.55)/8.;
     float radius=.002+.147*t*t;
     vec2 stepUV=dir*pixel*min(85.,radius*focal/z);
     float a=z-distanceAt(coord+stepUV),b=z-distanceAt(coord-stepUV);
     vec2 d=vec2(a,b);
     vec2 angles=d*inversesqrt(d*d+vec2(radius*radius));
     float curvature=max(0.,angles.x+angles.y-.075);
     ao+=curvature*(1.-smoothstep(.09,.40,min(abs(a),abs(b))))*(1.-smoothstep(.28,.75,max(abs(a),abs(b))));
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   vec3 base=film(texture2D(source,coord).rgb);
   vec2 k=pixel*1.55;
   vec3 around=(film(texture2D(source,coord+vec2(k.x,0.)).rgb)+film(texture2D(source,coord-vec2(k.x,0.)).rgb)
    +film(texture2D(source,coord+vec2(0.,k.y)).rgb)+film(texture2D(source,coord-vec2(0.,k.y)).rgb))*.25;
   // Blend subpixel edges before sharpening to avoid stair-steps on brass and type.
   vec2 h=pixel*.36;
   vec3 fine=(film(texture2D(source,coord+h).rgb)+film(texture2D(source,coord-h).rgb)
             +film(texture2D(source,coord+vec2(h.x,-h.y)).rgb)
             +film(texture2D(source,coord+vec2(-h.x,h.y)).rgb))*.25;
   // Increase local contrast on nearby materials without sharpening the distant skyline.
   float nearField=1.-smoothstep(4.1,5.4,z);
   fine=mix(fine,base,.48*nearField);
   vec3 sharp=fine+clamp((fine-around)*(.37+.24*nearField),-fine*.22,fine*.30);
   vec2 v=coord-.5;
   vec3 c=sharp*(1.-min(.56,.107*ao))*(1.05-.62*dot(v,v));
   c=pow(max(c,vec3(0.)),vec3(1.035))*vec3(1.04,1.005,.99);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`})
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),effect))

 // Freeze the opaque room and its processed lighting until the camera changes.
 // Keep depth for live steam, rain and particles behind the furniture.
 const still=new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace})
 const motion=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const display=new T.ShaderMaterial({
  depthFunc:T.AlwaysDepth,uniforms:{image:{value:null},depthMap:{value:null}},
  vertexShader:effect.vertexShader,
  fragmentShader:`varying vec2 coord;
   uniform sampler2D image,depthMap;
   void main(){
    gl_FragDepth=texture2D(depthMap,coord).r;
    gl_FragColor=texture2D(image,coord);
    #include <colorspace_fragment>
   }`
 })
 const screen=pass.children[0]
 let dirty=true
 const invalidate=()=>{dirty=true}
 const compact=matchMedia('(pointer:coarse)').matches
 function draw(moving,settling){
  renderer.getDrawingBufferSize(size)
  // During a short pause in a drag, reuse the last motion buffer.
  if(moving || (dirty && !settling)){
   const target=moving?motion:buffer
   const budget=compact?700000:1450000
   const scale=moving?Math.min(.8,Math.sqrt(budget/(size.x*size.y))):1
   target.setSize(Math.max(1,Math.round(size.x*scale)),Math.max(1,Math.round(size.y*scale)))
   camera.layers.set(0)
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   if(!moving){
    still.setSize(size.x,size.y)
    uniforms.pixel.value.set(1/size.x,1/size.y)
    uniforms.focal.value=size.y*.5*camera.projectionMatrix.elements[5]
    screen.material=effect
    renderer.setRenderTarget(still)
    renderer.render(pass,ortho)
   }
   display.uniforms.image.value=moving?motion.texture:still.texture
   display.uniforms.depthMap.value=target.depthTexture
   dirty=moving
  }
  screen.material=display
  renderer.setRenderTarget(null)
  renderer.render(pass,ortho)
  renderer.autoClear=false
  camera.layers.set(1)
  renderer.render(live,camera)
  renderer.autoClear=true
  camera.layers.set(0)
 }
 return {draw,invalidate}
}
