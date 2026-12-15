// Apparent solar time at Boston from UTC, independent of the visitor's time zone.
export function sunlight(now) {
  const rad=Math.PI/180, lat=42.36*rad
  const days=now/86400000-10957.5
  const anomaly=(357.529+.98560028*days)*rad
  const longitude=(280.459+.98564736*days+1.915*Math.sin(anomaly)+.02*Math.sin(2*anomaly))*rad
  const declination=Math.asin(Math.sin(23.439*rad)*Math.sin(longitude))
  const ascension=Math.atan2(Math.cos(23.439*rad)*Math.sin(longitude),Math.cos(longitude))
  const hourAngle=(280.46+360.9856474*days-71.06)*rad-ascension
  const elevation=Math.asin(Math.sin(lat)*Math.sin(declination)+Math.cos(lat)*Math.cos(declination)*Math.cos(hourAngle))/rad
  const fade=(a,b)=>{
    const t=Math.max(0,Math.min(1,(elevation-a)/(b-a)))
    return t*t*(3-2*t)
  }
  return {day:fade(-7,5),gold:fade(-7,-1)*(1-fade(0,10))}
}

const clouds={clear:0,partly:.3,cloudy:.76,fog:.91,rain:.88,storm:1,snow:.84}
export function bostonWindow({T,scene,asset,box,invalidate,ambient,windowLight,deskLight,ceiling}) {
  const uniforms={
    dayView:{value:asset('day.webp')},nightView:{value:asset('night.webp')},
    daylight:{value:0},warm:{value:0},cloud:{value:0},mist:{value:0}
  }
  const glass=new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord;
    uniform sampler2D dayView,nightView;
    uniform float daylight,warm,cloud,mist;
    void main(){
      vec3 night=texture2D(nightView,coord).rgb*vec3(.68,.73,.92);
      vec3 noon=texture2D(dayView,coord).rgb;
      float sky=smoothstep(.34,.86,coord.y);
      vec3 col=mix(night,noon*vec3(1.,.98,.93),daylight);
      float luma=dot(col,vec3(.2126,.7152,.0722));
      col=mix(col,vec3(.78,.86,1.)*luma,cloud*.85);
      col*=1.-.35*cloud*daylight;
      col=mix(col,col*vec3(1.32,.72,.45)+vec3(.24,.074,.015)*(.4+sky),warm);
      col=mix(col,vec3(.69,.76,.85)*(.056+.72*daylight),mist*(.75+.25*sky));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`})
  const pane=box(-2.2,2.55,-2.91,3.3,1.8,.05,glass)
  pane.castShadow=false
  const geometry=new T.BufferGeometry(), positions=new Float32Array(240*6)
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage))
  const streaks=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xd6ebff,transparent:true,depthWrite:false}))
  streaks.layers.set(1)
  streaks.frustumCulled=false
  scene.add(streaks)
  let condition,observation,nextFetch=0
  function apply(){
    const now=Date.now()
    const state=observation && now-observation.observedAt<7200000?observation.condition:'clear'
    const {day,gold}=sunlight(now)
    const cloud=clouds[state],warm=gold*(1-cloud*.79)
    const u=uniforms
    if(condition===state && u.daylight.value===day && u.warm.value===warm)return
    condition=state
    u.daylight.value=day
    u.warm.value=warm
    u.cloud.value=cloud
    u.mist.value=state==='fog'?.69:state==='snow'?.32:cloud*.12
    const sun=day*(1-.52*cloud)
    ambient.intensity=.32+sun*1.05
    ambient.color.setHex(0xeeeaff).lerp(new T.Color(0xd9ecff),day).lerp(new T.Color(0xffbc91),warm)
    windowLight.color.setHex(0x80aeff).lerp(new T.Color(0xfff6e6),sun).lerp(new T.Color(0xff9a55),warm)
    windowLight.intensity=3.2+sun*9+warm*3
    windowLight.distance=5+day*2
    deskLight.intensity=2.2-1.28*sun
    ceiling.intensity=17-6*sun
    ceiling.color.setHex(0xffdfb5).lerp(new T.Color(0xf4f8ff),day)
    streaks.visible=['rain','snow','storm'].includes(state)
    streaks.material.opacity=state==='snow'?.82:state==='storm'?.37:.24
    invalidate()
  }
  async function refresh(){
    if(document.hidden)return
    apply()
    if(Date.now()<nextFetch)return
    nextFetch=Date.now()+600000
    try{
      const response=await fetch('/api/boston',{signal:AbortSignal.timeout(10000)})
      if(!response.ok)throw Error('Observation unavailable')
      const data=await response.json()
      if(!Object.hasOwn(clouds,data.condition)||!Number.isFinite(data.observedAt))throw Error('Invalid weather')
      observation=data
      apply()
    }catch{nextFetch=Date.now()+120000}
  }
  refresh()
  setInterval(refresh,60000)
  document.addEventListener('visibilitychange',refresh)
  return time=>{
    if(!streaks.visible)return
    const snow=condition==='snow', storm=condition==='storm'
    const step=snow?.012:storm?.093:.054
    for(let i=0;i<positions.length;i+=6){
      const speed=(.62+i%13*.078)*(snow?.23:storm?2.9:1.53)
      const y=1.69+(1-(time*speed+i*.17383)%1)*(1.71-step)
      const x=-3.77+3.12*((i*.618034)%1)+(snow?.042*Math.sin(i+time):-.033*(y-2.5))
      positions[i]=x;positions[i+1]=y;positions[i+2]=positions[i+5]=-2.87
      positions[i+3]=x+(snow?0:step*.16);positions[i+4]=y+step
    }
    geometry.attributes.position.needsUpdate=true
  }
}
