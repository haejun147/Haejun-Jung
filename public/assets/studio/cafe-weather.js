// NOAA solar position, using UTC minutes and Seoul's east longitude.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
window.seoulSun=function(date=new Date()){
  const {sin,cos,asin,PI}=Math
  const rad=PI/180,latitude=37.5665*rad,longitude=126.978
  const year=date.getUTCFullYear(),start=Date.UTC(year,0,1)
  const g=2*PI*(date-start-43200000)/(Date.UTC(year+1,0,1)-start)
  const equation=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
  const decl=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)
    -.002697*cos(3*g)+.00148*sin(3*g)
  const minutes=date.getUTCHours()*60+date.getUTCMinutes()+date.getUTCSeconds()/60
  const angle=((minutes+equation+4*longitude)%1440/4-180)*rad
  const elevation=asin(sin(latitude)*sin(decl)+cos(latitude)*cos(decl)*cos(angle))/rad
  return {elevation,rising:angle<0}
}

window.cafeWeather=function({element,change}){
  const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
  const online=/^https?:$/.test(location.protocol)
  element.innerHTML=`
    <summary></summary>
    <small>Weather adapted from <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></small>`
  const summary=element.querySelector('summary')
  const credits=element.querySelector('small')
  const labels={clear:'Clear',cloudy:'Cloudy',fog:'Fog',rain:'Rain',snow:'Snow',storm:'Storm'}
  const interval=10*60*1000,maxAge=45*60*1000
  let request,poll,timeout,ticker,due=0,active=null
  summary.onclick=event=>{if(!active)event.preventDefault()}

  function display(data){
    clearTimeout(ticker)
    const now=Date.now()
    const remaining=data?Date.parse(data.observedAt)+maxAge-now:0
    active=remaining>0?data:null
    let text='Seoul · '+clock.format(now)
    if(active){
      text+=` · ${labels[active.condition]} · ${Math.round(active.temperature)}°C`
      if(!credits.parentNode)element.append(credits)
    }else{
      element.open=false
      credits.remove()
    }
    summary.textContent=text
    summary.setAttribute('aria-disabled',String(!active))
    summary.tabIndex=active?0:-1
    element.hidden=false
    // Keep the wall clock aligned to real minutes without polling for weather.
    const minute=60000-now%60000
    ticker=setTimeout(()=>display(active),active?Math.min(minute,remaining):minute)
    change(active)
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
    clearTimeout(ticker)
    request?.abort()
    request=null
  }
  function visibility(){
    pause()
    if(document.hidden)return
    display(active)
    if(!online)return
    const now=Date.now()
    if(due<=now)refresh()
    else poll=setTimeout(refresh,due-now)
  }
  document.addEventListener('visibilitychange',visibility)
  visibility()
  return ()=>{
    document.removeEventListener('visibilitychange',visibility)
    summary.onclick=null
    pause()
  }
}
