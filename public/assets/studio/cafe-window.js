// Both panes share the same horizon. The skyline stays distant as you walk
// past the mullions. Only the light and precipitation outside follow Seoul.
window.cafeWindow=function(T,sky,clouds,room){
  // Samples are display-referred, including the photographic evening plate.
  function imageMap(image){
    const map=new T.Texture(image)
    map.wrapS=map.wrapT=T.MirroredRepeatWrapping
    map.needsUpdate=true
    return map
  }
  const map=imageMap(sky),blue=imageMap(clouds),counter=imageMap(room)
  const uniforms={
    panorama:{value:map},skyCover:{value:0},mist:{value:0},rain:{value:0},
    snow:{value:0},seconds:{value:0},clouds:{value:blue},cafe:{value:counter},
    noon:{value:0},night:{value:0},morning:{value:0}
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
      uniform sampler2D panorama,clouds,cafe;
      uniform float skyCover,mist,rain,snow,seconds,noon,night,morning;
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
      // Small beads stay attached to the glass when the visitor moves.
      vec3 beads(vec2 p){
        vec2 cell=floor(p);
        float r=randomCell(cell);
        vec2 d=fract(p)-vec2(.19+.62*r,.18+.64*randomCell(cell+7.));
        d.y*=.96-.18*r;
        float size=.021+.091*r*r;
        vec2 q=d/size;
        float radius=length(q);
        float body=1.-smoothstep(.67,1.1,radius);
        float glint=1.-smoothstep(.02,.57,length(q-vec2(-.26,-.44)));
        return vec3(body,glint,body*q.y);
      }
      // Separate the luminous sky from the distant city by hue and height.
      // Keeping the same plate holds every rooftop in place as the light changes.
      float skyMatte(vec2 uv,vec3 rgb){
        float high=uv.y;
        float sunset=smoothstep(.67,.855,rgb.r);
        float edge=smoothstep(.50,.565,high);
        float matte=max(edge*sunset,smoothstep(.605,.676,high));
        // Namsan and the silhouette of the tower interrupt the sky.
        // Tower profile in pixels of the original panoramic source. Keep
        // the needle and observation deck separate from the warm horizon.
        vec2 t=vec2(abs(uv.x*1923.-1325.),818.*(1.-high));
        float stem=.82+1.05*step(231.,t.y)+.75*step(279.,t.y);
        float deck=step(259.,t.y)*(1.-step(279.,t.y))*(6.7+2.25*step(266.,t.y));
        float mask=(1.-smoothstep(max(stem,deck)-.55,max(stem,deck)+.45,t.x))
          *smoothstep(190.,192.,t.y)*(1.-smoothstep(338.,341.,t.y));
        return matte*(1.-mask);
      }
      vec3 outside(vec2 uv){
        float v=uv.y;
        vec3 rgb=texture2D(panorama,vec2(uv.x,clamp(v,.001,.999))).rgb;
        float matte=skyMatte(uv,rgb);
        // Remove leftover sunset colour on the beacon, retaining the lit
        // lower shaft at night. A narrow diffuse edge makes the spire legible.
        float tower=(1.-smoothstep(.005,.006,abs(uv.x-.689)))*smoothstep(.582,.59,v)
          *(1.-smoothstep(.768,.771,v));
        float l=dot(rgb,vec3(.25,.65,.10));
        float air=smoothstep(.54,1.21,v);
        vec3 blue=texture2D(clouds,vec2(uv.x*.97+.026,.12+.85*air)).rgb;
        // Natural daylight, warm evening and blue hour share a continuous horizon.
        vec3 daylight=mix(vec3(1.,.95,.89),blue,.36+.64*smoothstep(.55,.95,v));
        vec3 evening=mix(rgb,vec3(.34,.36,.50),smoothstep(.88,1.,v));
        evening=mix(evening,evening*vec3(.95,1.025,1.12),morning);
        vec3 midnight=mix(vec3(.157,.20,.30),vec3(.027,.06,.13),smoothstep(.54,.92,v));
        midnight+=.13*(blue-blue.b*.71)*(.4+skyCover);
        vec3 sky=mix(mix(evening,daylight,noon),midnight,night);
        float brightness=dot(sky,vec3(.28,.60,.12));
        sky=mix(sky,vec3(.88,.93,1.)*(brightness*.72+.21*(1.-night)+night*.014),skyCover);
        sky*=1.-.21*rain;
        // Cool the hills at night while preserving the tiny warm lights of the city.
        float lamps=smoothstep(.51,.875,l)*smoothstep(.58,.90,rgb.r);
        vec3 lit=rgb*vec3(1.04,1.12,1.17)+vec3(.025,.042,.042);
        lit=mix(lit,vec3(l)*1.14+.05,.13);
        lit=mix(lit,vec3(.78,.8,.84)*l,.69*lamps);
        lit=mix(lit,vec3(.82,.89,.94)*(.18+.42*l),tower);
        vec3 dark=rgb*vec3(.26,.345,.51)+vec3(.01,.016,.037);
        dark=mix(dark,min(vec3(1.),rgb*vec3(1.36,1.22,1.07)),lamps);
        float shaft=1.-smoothstep(.64,.661,v);
        vec3 beacon=mix(vec3(.22,.39,.76)*(.31+l),vec3(1.,.83,.60)*(.52+.59*l),shaft);
        dark=mix(dark,beacon,tower);
        vec3 city=mix(mix(rgb,lit,noon),dark,night);
        city*=1.-.17*rain;
        city=mix(city,vec3(.87,.94,1.)*dot(city,vec3(.25,.65,.1)),.28*skyCover);
        city+=snow*vec3(.07,.094,.116)*(1.-.67*night);
        vec3 col=mix(city,sky,matte);
        vec3 haze=mix(vec3(.72,.74,.79),vec3(.16,.19,.24),night);
        col=mix(col,haze,mist*(.2+.57*smoothstep(.09,.55,v)));
        return mix(vec3(.12,.087,.088)*(1.-.56*night),col,smoothstep(-.045,.113,v));
      }
      vec3 reflectedLight(vec3 d){
        // Reflect the actual counter wall, including the lamp above the espresso bar.
        float travel=(pane.z+3.54)/max(.001,-d.z);
        vec2 xy=pane.xy+vec2(-d.x,d.y)*travel;
        vec2 uv=vec2(.25+.75*(.78*xy.x+1.54)/4.98,1.-.685*(2.06-xy.y)/2.8);
        vec3 reflected=texture2D(cafe,clamp(uv,.001,.999),1.85).rgb;
        float inside=smoothstep(.235,.30,uv.x)*(1.-smoothstep(.94,1.,uv.x))
          *smoothstep(.30,.34,uv.y)*(1.-smoothstep(.97,1.,uv.y))*smoothstep(.02,.1,-d.z);
        return reflected*reflected*inside*(.13+.24*night-.04*noon);
      }
      void main(){
        vec3 d=normalize(pane-cameraPosition);
        bool left=pane.x< -2.669;
        vec2 surface=vec2(left?pane.z:pane.x,pane.y);
        float angle=atan(d.z,-d.x);
        float u=.69-(angle+.882)*.49;
        // At an acute angle to the short pane, keep the tower singular.
        if(u>1.)u=1.+.21*(1.-exp(-4.76*(u-1.)));
        float v=.538+d.y*1.22;
        vec3 col=outside(vec2(u,v));
        if(left)col+=reflectedLight(d);
        vec2 air=vec2(-angle,d.y);
        if(rain>0.){
          float water=streaks(air,3.9)+.52*streaks(air*1.7,5.2);
          col=mix(col,vec3(.98,.94,.89),rain*water*.22);
          vec3 drop=beads(surface*17.)+.72*beads(surface*35.7);
          col*=1.-rain*(drop.x*.35+drop.z*.3);
          col+=rain*(.79*drop.y+.092*drop.x);
        }
        if(snow>0.){
          float light=flakes(air*15.,1.1,.27)+.8*flakes(air*31.,1.72,.2);
          col=mix(col,vec3(1.,.98,.94),min(light,1.));
        }
        gl_FragColor=vec4(col,1.);
      }`
  })
  function set(data){
    const sun=window.seoulSun()
    uniforms.noon.value=T.MathUtils.smoothstep(sun.elevation,-1,13)
    uniforms.night.value=1-T.MathUtils.smoothstep(sun.elevation,-10,0)
    uniforms.morning.value=sun.rising?1:0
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
  set(null)
  return {glass,set,tick,dispose(){map.dispose();blue.dispose();counter.dispose()}}
}
