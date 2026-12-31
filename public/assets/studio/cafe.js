(()=>{
  // Assets are independent of the dialog. Retrying only downloads failures.
  const scripts=new Map()
  function load(file){
    if(!scripts.has(file)){
      const task=new Promise((resolve,reject)=>{
        const script=document.createElement('script')
        script.fetchPriority='low'
        script.src='/assets/studio/'+file+'.js'
        script.onload=resolve
        script.onerror=()=>{scripts.delete(file);script.remove();reject(Error(file))}
        document.head.append(script)
      })
      scripts.set(file,task)
    }
    return scripts.get(file)
  }
  const images=['room','wood','office','seoul','clouds']
  let ready
  window.prepareCafe=function(){
    if(!ready){
      const pictures=load('cafe-assets').then(()=>Promise.all(images.map(async key=>{
        const image=new Image()
        image.fetchPriority='low'
        image.src=window.CAFE_ASSETS[key]
        await image.decode()
        return image
      })))
      ready=Promise.all([pictures,...['cafe-scene','cafe-serving','cafe-table',
        'cafe-window','cafe-lounge','cafe-shell','cafe-weather'].map(load)])
        .then(([decoded])=>decoded)
        .catch(error=>{ready=null;throw error})
    }
    return ready
  }
  let selection='americano'
  window.mountCafe=function(dialog,letter){
    const sound=document.getElementById('sound')
    const stage=document.createElement('div')
    stage.className='cafe-seat'
    stage.innerHTML=`
      <canvas class="cafe-scene" tabindex="0" aria-label="Café Haejun. Use the arrow keys to walk, Q and E to turn, and Enter to interact."></canvas>
      <div class="cafe-title">Café Haejun<details class="cafe-weather" hidden></details></div>
      <div class="cafe-controls">
        <button type="button" class="cafe-office" aria-label="Return to Office">Office</button>
        <button type="button" class="cafe-open" aria-haspopup="dialog">Menu</button>
        <button type="button" class="cafe-guide" hidden>Window</button>
        <button type="button" class="cafe-sound"></button>
      </div>
      <span class="cafe-serving" role="status"></span>`
    dialog.append(stage)
    const saved=window.roomCache.take('coffee')
    const placeholder=stage.querySelector('canvas')
    const world=saved||{canvas:placeholder}
    const {canvas}=world
    if(saved)placeholder.replaceWith(canvas)
    const button=stage.querySelector('.cafe-open')
    const music=stage.querySelector('.cafe-sound')
    const status=stage.querySelector('.cafe-serving')
    const guide=stage.querySelector('.cafe-guide')
    const weather=stage.querySelector('.cafe-weather')
    let seat,timer,stopWeather
    const menu=window.createCafeMenu(dialog,letter,key=>{
      selection=key
      seat?.serve(key)
      clearTimeout(timer)
      status.textContent=dialog.querySelector('[data-serving="'+key+'"] span').textContent
      status.classList.add('show')
      timer=setTimeout(()=>status.classList.remove('show'),2400)
    })
    const open=()=>{if(dialog.open)menu.open(selection)}
    // Paint a working table before first-time shader compilation. A retained
    // canvas already has the visitor's selected drink, so use it immediately.
    let painted
    if(!saved){
      const poster=document.createElement('div')
      const src=window.roomPoster('coffee')
      poster.className='cafe-poster'+(src.endsWith('-mobile.jpg')?' portrait':'')
      poster.style.backgroundImage='url("'+src+'")'
      const card=document.createElement('button')
      card.type='button'
      card.setAttribute('aria-label','Open café menu')
      card.setAttribute('aria-haspopup','dialog')
      card.onclick=open
      poster.append(card)
      canvas.before(poster)
      painted=new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }
    canvas.focus({preventScroll:true})
    guide.onclick=()=>{seat?.navigate();canvas.focus({preventScroll:true})}
    const menuDialog=dialog.querySelector('.cafe-menu')
    menuDialog.addEventListener('close',()=>seat?.refresh())
    stage.addEventListener('pointerdown',event=>{
      if(!weather.contains(event.target))weather.open=false
    })
    button.onclick=open
    stage.querySelector('.cafe-office').onclick=()=>dialog.close()
    music.innerHTML=sound.innerHTML
    music.title=sound.title
    function sync(){
      music.setAttribute('aria-pressed',sound.getAttribute('aria-pressed'))
      music.lastElementChild.textContent=sound.lastElementChild.textContent
    }
    const playback=new MutationObserver(sync)
    playback.observe(sound,{attributes:true,attributeFilter:['aria-pressed']})
    sync()
    function listen(){window.studySound.openPlayer(music)}
    music.onclick=listen
    // A gesture on the playback switch must not first unlock and then pause the song.
    for(const event of ['pointerup','keydown'])music.addEventListener(event,e=>e.stopPropagation())
    function detach(){
      canvas.removeEventListener('webglcontextlost',fallback)
      stopWeather?.()
      seat?.destroy()
      seat=null
    }
    dialog.addEventListener('close',()=>{
      playback.disconnect()
      clearTimeout(timer)
      detach()
      menu.destroy()
      canvas.remove()
      if(world.renderer&&!canvas.hidden)window.roomCache.save('coffee',world)
    },{once:true})
    function fallback(){
      if(!dialog.open)return
      detach()
      if(world.renderer)window.roomCache.dispose(world)
      guide.hidden=weather.hidden=true
      canvas.hidden=true
      stage.classList.add('flat')
      const card=document.createElement('button')
      card.className='cafe-card'
      card.setAttribute('aria-haspopup','dialog')
      card.innerHTML=window.cafeCup+'Menu'
      card.onclick=open
      stage.append(card)
    }
    Promise.all([window.prepareCafe(),painted]).then(([images])=>{
      if(!dialog.open)return
      seat=window.cafeScene({world,images,selection,open,listen,guide,
        leave:()=>dialog.close(),enabled:()=>dialog.open&&!menuDialog.open})
      canvas.addEventListener('webglcontextlost',fallback,{once:true})
      guide.hidden=false
      stopWeather=window.cafeWeather({element:weather,change:seat.setWeather})
      canvas.classList.add('ready')
    }).catch(error=>{
      console.warn('The café is using its still view.',error)
      fallback()
    })
  }
})()
