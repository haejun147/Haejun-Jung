window.museumUI=function(dialog,photos,images,{study,visit,showRoom,stop}){
  const controls=document.createElement('div')
  controls.className='museum-controls'
  controls.innerHTML=`
    <button class="museum-room" type="button">Gallery I</button>
    <button class="museum-room" type="button">Gallery II</button>
    <button class="museum-index" type="button" aria-label="All photographs" aria-haspopup="dialog">
      <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
        <path d="M0 0h4v4H0zM7 0h4v4H7zM14 0h4v4h-4zM0 7h4v4H0zM7 7h4v4H7zM14 7h4v4h-4zM0 14h4v4H0zM7 14h4v4H7zM14 14h4v4h-4z"/>
      </svg>
    </button>`
  controls.prepend(study)
  dialog.append(controls)
  const rooms=controls.querySelectorAll('.museum-room')
  rooms.forEach((button,i)=>button.onclick=()=>showRoom(i+1))
  function room(n){
    rooms.forEach((button,i)=>button.setAttribute('aria-pressed',String(i+1===n)))
  }
  room(1)

  function modal(name,label,content){
    const panel=document.createElement('dialog')
    panel.className='museum-modal '+name
    panel.setAttribute('aria-label',label)
    panel.innerHTML='<button type="button" class="s-close" aria-label="Close" autofocus></button>'+content
    panel.querySelector('.s-close').onclick=()=>panel.close()
    dialog.append(panel)
    return panel
  }
  const sheet=modal('museum-sheet','All photographs','<div class="museum-grid"></div>')
  const grid=sheet.querySelector('.museum-grid')
  controls.querySelector('.museum-index').onclick=()=>{
    stop()
    if(!grid.childElementCount){
      photos.forEach((alt,i)=>{
        const button=document.createElement('button')
        const image=new Image()
        image.src=images[i]
        image.alt=alt
        button.type='button'
        button.append(image)
        button.onclick=()=>{sheet.close();visit(i)}
        grid.append(button)
      })
    }
    sheet.showModal()
  }

  const arrow='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
  const viewer=modal('museum-viewer','Photograph',`
    <img draggable="false" alt="">
    <div class="museum-pager">
      <button type="button" aria-label="Previous photograph">${arrow}</button>
      <span aria-live="polite" aria-atomic="true"></span>
      <button type="button" aria-label="Next photograph">${arrow}</button>
    </div>`)
  const print=viewer.querySelector('img')
  const counter=viewer.querySelector('.museum-pager span')
  const [previous,next]=viewer.querySelectorAll('.museum-pager button')
  const number=n=>String(n).padStart(2,'0')
  let current=0,touch
  function select(i){
    current=(i+photos.length)%photos.length
    const id=number(current+1)
    print.alt=photos[current]
    print.src='/assets/homepage/gallery/'+id+'-large.jpg'
    counter.textContent=id+' / '+number(photos.length)
  }
  previous.onclick=()=>select(current-1)
  next.onclick=()=>select(current+1)
  viewer.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    select(current+(e.key==='ArrowLeft'?-1:1))
  }
  print.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
  print.ontouchend=e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX
    const dy=e.changedTouches[0].clientY-touch.clientY
    touch=null
    if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))select(current+(dx>0?-1:1))
  }
  function enabled(){return dialog.open&&!sheet.open&&!viewer.open}
  function inspect(i){
    if(!enabled())return
    stop()
    select(i)
    viewer.showModal()
  }
  function destroy(){
    controls.remove()
    sheet.remove()
    viewer.remove()
  }
  return {enabled,inspect,room,destroy}
}
