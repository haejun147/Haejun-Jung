window.cafeWeather=function({element,change}){
  element.hidden=true
  if(!/^https?:$/.test(location.protocol)){
    change(null)
    return ()=>{}
  }
  element.innerHTML=`
    <summary></summary>
    <small>Weather adapted from <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></small>`
  const summary=element.querySelector('summary')
  const labels={clear:'Clear',cloudy:'Cloudy',fog:'Fog',rain:'Rain',snow:'Snow',storm:'Storm'}
  const interval=10*60*1000,maxAge=45*60*1000
  let request,poll,timeout,expiry,due=0,expires=0

  function display(data){
    clearTimeout(expiry)
    element.hidden=!data
    if(data){
      summary.textContent=`Seoul · ${labels[data.condition]} · ${Math.round(data.temperature)}°C`
      expires=Date.parse(data.observedAt)+maxAge
      expiry=setTimeout(()=>display(null),expires-Date.now())
    }else{
      expires=0
      element.open=false
      summary.textContent=''
    }
    change(data)
  }
  async function refresh(){
    const current=request=new AbortController()
    timeout=setTimeout(()=>current.abort(),6500)
    let report=null
    try{
      const response=await fetch('/api/seoul',{signal:current.signal,credentials:'omit'})
      if(response.ok){
        const {condition,temperature,cloud,observedAt}=await response.json()
        const age=Date.now()-Date.parse(observedAt)
        if(typeof condition==='string'&&Object.hasOwn(labels,condition)
          &&Number.isFinite(temperature)&&Math.abs(temperature)<=60
          &&Number.isFinite(cloud)&&cloud>=0&&cloud<=1
          &&typeof observedAt==='string'&&age>=-60000&&age<maxAge){
          report={condition,temperature,cloud,observedAt}
        }
      }
    }catch{
      // The café keeps its local lighting if the weather service is offline.
    }
    if(request!==current)return
    clearTimeout(timeout)
    request=null
    due=Date.now()+interval
    poll=setTimeout(refresh,interval)
    display(current.signal.aborted?null:report)
  }
  function pause(){
    clearTimeout(poll)
    clearTimeout(timeout)
    clearTimeout(expiry)
    request?.abort()
    request=null
  }
  function visibility(){
    pause()
    if(document.hidden)return
    const now=Date.now()
    if(expires&&expires<=now)display(null)
    if(expires)expiry=setTimeout(()=>display(null),expires-now)
    if(due<=now)refresh()
    else poll=setTimeout(refresh,due-now)
  }
  document.addEventListener('visibilitychange',visibility)
  visibility()
  return ()=>{
    document.removeEventListener('visibilitychange',visibility)
    pause()
  }
}
