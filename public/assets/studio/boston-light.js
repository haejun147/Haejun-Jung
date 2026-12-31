// The office clock and the sky use the same instant. Compute the sun at Boston
// directly from UTC, so a visitor's time zone and DST never shift the sunset.
window.bostonLight=(()=>{
  const T=THREE,loader=new T.TextureLoader()
  const images=window.bostonFrames||{day:'/assets/study/day.webp',night:'/assets/study/night.webp'}
  const clouds={clear:0,partly:.3,cloudy:.76,fog:.91,rain:.88,storm:1,snow:.84}
  function sunlight(now){
    const rad=Math.PI/180,lat=42.36*rad
    const days=now/86400000-10957.5
    const anomaly=(357.529+.98560028*days)*rad
    const longitude=(280.459+.98564736*days+1.915*Math.sin(anomaly)+.02*Math.sin(2*anomaly))*rad
    const declination=Math.asin(Math.sin(23.439*rad)*Math.sin(longitude))
    const ascension=Math.atan2(Math.cos(23.439*rad)*Math.sin(longitude),Math.cos(longitude))
    const hourAngle=(280.46+360.9856474*days-71.06)*rad-ascension
    const elevation=Math.asin(Math.sin(lat)*Math.sin(declination)+Math.cos(lat)*Math.cos(declination)*Math.cos(hourAngle))/rad
    const fade=(a,b)=>T.MathUtils.smoothstep(elevation,a,b)
    return {day:fade(-7,5),gold:fade(-7,-1)*(1-fade(0,10))}
  }
  const u={dayView:{value:null},nightView:{value:null},daylight:{value:0},gold:{value:0},
    cloud:{value:0},mist:{value:0},hasDay:{value:false},hasNight:{value:false}}
  const material=new T.ShaderMaterial({
    uniforms:u,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord;
      uniform sampler2D dayView,nightView;
      uniform bool hasDay,hasNight;
      uniform float daylight,gold,cloud,mist;
      void main(){
        float sky=smoothstep(.25,.95,coord.y);
        vec3 day=hasDay?texture2D(dayView,coord).rgb:mix(vec3(.64,.71,.76),vec3(.16,.4,.84),sky);
        vec3 night=hasNight?texture2D(nightView,coord).rgb:vec3(.01,.021,.061);
        vec3 col=mix(night*vec3(.74,.78,.94),day,daylight);
        float luma=dot(col,vec3(.2126,.7152,.0722));
        col=mix(col,vec3(.84,.9,1.)*luma,cloud*.85)*(1.-.29*cloud*daylight);
        col=mix(col,col*vec3(1.23,.61,.36)+vec3(.25,.065,.015)*(.42+sky),gold);
        col=mix(col,vec3(.69,.76,.85)*(.05+.72*daylight),mist*(.72+.28*sky));
        vec2 edge=min(coord,1.-coord);
        col*=.7+.3*smoothstep(0.,.045,min(edge.x,edge.y));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  // Decode the current panorama alongside the room. It never gates entry.
  const requested=new Set()
  let redraw
  function load(key,texture,available){
    if(requested.has(key))return
    requested.add(key)
    loader.loadAsync(images[key]).then(map=>{
      map.colorSpace=T.SRGBColorSpace
      texture.value=map
      available.value=true
      redraw?.()
    },()=>requested.delete(key))
  }
  function setSky(day){
    u.daylight.value=day
    if(day>0)load('day',u.dayView,u.hasDay)
    if(day<1)load('night',u.nightView,u.hasNight)
  }
  setSky(sunlight(Date.now()).day)

  function connect(ambient,key,windowLight){
    let observation,nextFetch=0,minute
    function apply(now){
      const age=now-observation?.observedAt
      const state=age>=-60000&&age<7200000?observation.condition:'clear'
      const {day,gold}=sunlight(now)
      const cloud=clouds[state],warm=gold*(1-cloud*.79),sun=day*(1-.55*cloud)
      setSky(day)
      u.gold.value=warm
      u.cloud.value=cloud
      u.mist.value=state==='fog'?.68:state==='snow'?.34:cloud*.11
      ambient.intensity=1.3+.48*sun
      ambient.color.setHex(0xffe8ce).lerp(new T.Color(0xe3efff),day*.66)
      key.intensity=1.58+.55*sun
      key.color.setHex(0xffe1b4).lerp(new T.Color(0xfff6e6),day).lerp(new T.Color(0xffab78),warm)
      windowLight.intensity=2.45+4.65*sun+1.2*warm
      windowLight.color.setHex(0x779dff).lerp(new T.Color(0xe7f5ff),day).lerp(new T.Color(0xffa875),warm)
    }
    async function observe(){
      try{
        const response=await fetch('/api/boston',{signal:AbortSignal.timeout(6500),credentials:'omit'})
        if(!response.ok)throw Error()
        const data=await response.json()
        if(!Object.hasOwn(clouds,data.condition)||!Number.isFinite(data.observedAt))throw Error()
        observation=data
        apply(Date.now())
        redraw()
      }catch{nextFetch=Date.now()+120000}
    }
    return function refreshWindow(request){
      const now=Date.now(),current=Math.floor(now/60000)
      if(current===minute)return
      minute=current
      redraw=request
      apply(now)
      if(now>=nextFetch&&/^https?:$/.test(location.protocol)){
        nextFetch=now+600000
        observe()
      }
    }
  }
  return {material,connect}
})()
