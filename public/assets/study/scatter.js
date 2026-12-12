// Displace the actual globe points, preserving each point's position for its return.
export function scatter(T,earth,shell,halo,noise){
  const positions=earth.geometry.getAttribute('position')
  const home=positions.array.slice()
  const seeds=Float32Array.from(home,noise)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let start=null
  earth.frustumCulled=false
  positions.setUsage(T.DynamicDrawUsage)
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  const visibility=shell.uniforms.visibility
  function trigger(){
    if(start===null)start=performance.now()/1000
  }
  function update(t){
    if(start===null)return
    const short=reduced.matches
    const s=Math.max(0,t-start)/(short ? .33 : 1)
    const amount=smooth(s/.55)*(1-smooth((s-2.1)/1.1))
    visibility.value=1-amount
    halo.material.opacity=.19*(1-amount)
    earth.material.opacity=.49+.4*amount
    earth.material.size=.009+.004*amount
    if(s>=3.3){
      positions.array.set(home)
      positions.needsUpdate=true
      start=null
      return
    }
    for(let i=0;i<home.length;i+=3){
      const delay=seeds[i]*.36
      const u=s-delay
      const spread=smooth(u/.94)*(1-smooth((u-1.45)/1.49))*(short ? .19 : 1)
      const r=1+spread*(.64+seeds[i+1]*2.15)
      const phase=seeds[i+2]*6.283
      const theta=spread*(1.3+home[i+1]*3+Math.sin(phase+u)*.55)
      const cos=Math.cos(theta),sin=Math.sin(theta)
      const x=(home[i]*cos-home[i+2]*sin)*r
      const z=(home[i]*sin+home[i+2]*cos)*r
      // The axis is tilted. Lift the low particles to keep them above the desk.
      const lift=spread*(.34+.25*seeds[i]+.09*Math.cos(phase+u*3))
      const y=home[i+1]*(1+spread*.96)
      positions.array[i]=x-.352*lift
      positions.array[i+1]=y+.936*lift
      positions.array[i+2]=z
    }
    positions.needsUpdate=true
  }
  return {trigger,update}
}
