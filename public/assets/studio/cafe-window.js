// Both panes share the same horizon. The skyline stays distant as you walk
// past the mullions. Only the light and precipitation outside follow Seoul.
window.cafeWindow=function(T,sky){
  const map=new T.Texture(sky)
  map.wrapS=T.MirroredRepeatWrapping
  map.needsUpdate=true
  const uniforms={
    panorama:{value:map},skyCover:{value:0},mist:{value:0},rain:{value:0},
    snow:{value:0},seconds:{value:0}
  }
  const glass=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 pane;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        pane=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform sampler2D panorama;
      uniform float skyCover,mist,rain,snow,seconds;
      varying vec3 pane;
      float randomCell(vec2 p){
        vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float flakes(vec2 p,float speed,float drift){
        p.x+=drift*sin(3.*p.y+seconds*.63);
        p.y+=seconds*speed;
        vec2 cell=floor(p);
        float r=randomCell(cell);
        vec2 d=fract(p)-.22-.56*vec2(r,randomCell(cell.yx+3.1));
        return (1.-smoothstep(.006,.025+.065*r,length(d)))*r;
      }
      float streaks(vec2 p,float speed){
        p.x-=p.y*.16;
        p*=vec2(104.,7.8);
        float lane=randomCell(vec2(floor(p.x),speed));
        p.y+=seconds*speed*(.8+.42*lane)+lane*7.;
        vec2 cell=floor(p);
        float r=randomCell(cell);
        vec2 d=fract(p)-vec2(.16+.68*r,.5);
        return (1.-smoothstep(.005,.075+.016*r,length(d*vec2(1.,.6))))*step(.77,r);
      }
      void main(){
        vec3 d=normalize(pane-cameraPosition);
        float angle=atan(d.z,-d.x);
        float u=.69-(angle+.882)*.49;
        // At an acute angle to the short pane, keep the tower singular.
        if(u>1.)u=1.+.21*(1.-exp(-4.76*(u-1.)));
        float v=.538+d.y*1.22;
        vec3 col=texture2D(panorama,vec2(u,clamp(v,.001,.999))).rgb;
        col=mix(col,vec3(.34,.36,.50),smoothstep(.88,1.,v));
        col=mix(col,vec3(.13,.082,.08),1.-smoothstep(-.01,.13,v));
        float l=dot(col,vec3(.25,.65,.1));
        float sky=smoothstep(.43,.69,v);
        vec3 grey=vec3(.85,.92,1.)*l;
        col=mix(col,grey,skyCover*(.25+.56*sky));
        col*=1.-.15*skyCover-.18*rain;
        col+=snow*vec3(.08,.103,.14);
        col=mix(col,vec3(.69,.69,.72),mist*(.24+.58*smoothstep(.08,.56,v)));
        vec2 air=vec2(-angle,d.y);
        if(rain>0.){
          float water=streaks(air,3.9)+.52*streaks(air*1.7,5.2);
          col=mix(col,vec3(.98,.94,.89),rain*water*.41);
        }
        if(snow>0.){
          float light=flakes(air*15.,1.1,.27)+.8*flakes(air*31.,1.72,.2);
          col=mix(col,vec3(1.,.98,.94),min(light,1.));
        }
        gl_FragColor=vec4(col,1.);
      }`
  })
  function set(data){
    const kind=data?.condition
    const rain=kind==='storm' ? 1 : kind==='rain' ? .68 : 0
    const snow=kind==='snow'?1:0
    uniforms.skyCover.value=Math.max((data?.cloud||0)*.84,kind==='cloudy' ? .42 : 0,rain,snow)
    uniforms.mist.value=kind==='fog' ? .9 : snow*.35+rain*.24
    uniforms.rain.value=rain
    uniforms.snow.value=snow
    return !!(rain||snow)
  }
  function tick(t){uniforms.seconds.value=t*.001}
  return {glass,set,tick,dispose:()=>map.dispose()}
}
