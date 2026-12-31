(()=>{
  // The café loads only after someone selects the glass. The menu and the
  // invitation remain available even if the graphics context is unavailable.
  const scripts=new Map()
  function load(file){
    if(!scripts.has(file)){
      const task=new Promise((resolve,reject)=>{
        const script=document.createElement('script')
        script.src='/assets/studio/'+file+'.js'
        script.onload=resolve
        script.onerror=()=>{scripts.delete(file);script.remove();reject(Error(file))}
        document.head.append(script)
      })
      scripts.set(file,task)
    }
    return scripts.get(file)
  }
  let selection='americano'
  window.mountCafe=function(dialog,letter){
    const sound=document.getElementById('sound')
    const stage=document.createElement('div')
    stage.className='cafe-seat'
    stage.innerHTML=`
      <canvas class="cafe-scene" tabindex="-1" aria-label="Café Haejun, window seat facing the recording booth"></canvas>
      <div class="cafe-title">Café Haejun</div>
      <div class="cafe-controls">
        <button type="button" class="cafe-office" aria-label="Return to Office">Office</button>
        <button type="button" class="cafe-open" aria-haspopup="dialog">Menu</button>
        <button type="button" class="cafe-sound"></button>
      </div>
      <span class="cafe-serving" role="status"></span>`
    dialog.append(stage)
    const canvas=stage.querySelector('canvas')
    const button=stage.querySelector('.cafe-open')
    const music=stage.querySelector('.cafe-sound')
    const status=stage.querySelector('.cafe-serving')
    let seat,timer
    const menu=window.createCafeMenu(dialog,letter,key=>{
      selection=key
      seat?.serve(key)
      clearTimeout(timer)
      status.textContent=dialog.querySelector('[data-serving="'+key+'"] span').textContent
      status.classList.add('show')
      timer=setTimeout(()=>status.classList.remove('show'),2400)
    })
    const open=()=>{if(dialog.open)menu.open(selection)}
    canvas.focus({preventScroll:true})
    canvas.onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){e.preventDefault();open()}}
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
    function listen(){window.studySound.toggle()}
    music.onclick=listen
    // A gesture on the playback switch must not first unlock and then pause the song.
    for(const event of ['pointerup','keydown'])music.addEventListener(event,e=>e.stopPropagation())
    dialog.addEventListener('close',()=>{
      playback.disconnect()
      clearTimeout(timer)
      menu.destroy()
      seat?.destroy()
    },{once:true})
    function fallback(){
      if(!dialog.open)return
      seat?.destroy()
      seat=null
      canvas.hidden=true
      stage.classList.add('flat')
      const card=document.createElement('button')
      card.className='cafe-card'
      card.setAttribute('aria-haspopup','dialog')
      card.innerHTML=window.cafeCup+'Menu'
      card.onclick=open
      stage.append(card)
    }
    Promise.all(['cafe-scene','cafe-serving','cafe-table','cafe-assets'].map(load)).then(async()=>{
      if(!dialog.open)return
      const images=await Promise.all(['room','wood'].map(async key=>{
        const image=new Image()
        image.src=window.CAFE_ASSETS[key]
        await image.decode()
        return image
      }))
      if(!dialog.open)return
      seat=window.cafeScene({canvas,images,selection,open,listen})
      canvas.addEventListener('webglcontextlost',fallback,{once:true})
      canvas.classList.add('ready')
    }).catch(error=>{
      console.warn('The café is using its still view.',error)
      fallback()
    })
  }
})()
