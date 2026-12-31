// The invitation and the menu on the table share this ink drawing.
const cafeCup=`<svg xmlns="http://www.w3.org/2000/svg" class="cm-cup" viewBox="0 0 132 99" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M26 65C-7 73 1 88 37 92c31 4 79-1 89-14 5-7-9-12-30-14M20 71c-21 12 26 21 76 12 17-3 26-9 13-13M36 84c-14-1-21-8-8-11m56 8c11-1 26-6 18-9"/>
  <path d="M26 40c1 24 12 36 34 36 19 0 33-13 34-37m-68 1C27 29 93 29 94 39c0 10-69 13-68 1ZM94 43c18-12 27 13-7 19m7-14c12-8 12 4-3 9M35 53c2 7 4 10 8 13m-3-13 2 5"/>
  <path d="M32 43C36 35 84 35 89 42c-7 6-49 7-57 1Z" fill="currentColor" stroke="none"/>
  <path d="M52 28c5-8-7-9 0-17m13 14c4-2 0-14 2-18l14-4c-1 4 0 12-1 16"/>
  <path d="M65 23c-5-2-11 4-6 6 4 1 7-2 6-6Zm15-6c-6-2-10 3-7 6 4 1 8-2 7-6Z" fill="currentColor"/>
</svg>`

function createCafeMenu(parent,letter,onPick){
  const coffee=[
    ['americano','Americano','아메리카노'],
    ['latte','Café Latte','카페라떼'],
    ['cappuccino','Cappuccino','카푸치노'],
    ['vanilla','Vanilla Latte','바닐라 라떼'],
    ['mocha','Café Mocha','카페모카'],
    ['einspanner','Einspänner','아인슈페너'],
    ['macchiato','Caramel Macchiato','카라멜 마키아토']
  ]
  const tea=[
    ['matcha','Matcha Latte','말차라떼'],
    ['tea','Jeju Black Tea','제주 홍차']
  ]
  const evening=[
    ['wine','Château Margaux · 1 glass','샤토 마고 · 레드 와인 한 잔'],
    ['beer','Beer · 1 glass','맥주 한 잔']
  ]
  const sweets=[
    ['icecream','Vanilla Ice Cream','바닐라 아이스크림'],
    ['cake','Strawberry Shortcake','딸기 생크림 케이크']
  ]
  const items=list=>list.map(([key,en,ko])=>`
    <button type="button" data-serving="${key}">
      <span>${en}</span><small lang="ko">${ko}</small>
    </button>`).join('')

  const menu=document.createElement('dialog')
  menu.className='cafe-menu'
  menu.setAttribute('aria-label','Café Haejun menu')
  menu.innerHTML=`
    <button type="button" class="cm-close" aria-label="Close menu">
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <path d="m4 4 14 14M4 18 18 4" stroke="currentColor" stroke-width="1.4"/>
      </svg>
    </button>
    <div class="cm-spread">
      <section class="cm-list">
        <h2>Café Haejun</h2>
        <div class="cm-first">
          <h3>Signature</h3>
          ${items([['contrarian','Contrarian Coffee','콘트래리언 커피']])}
          <h3>Coffee</h3>${items(coffee)}
        </div>
        <div class="cm-second">
          <h3>Tea</h3>${items(tea)}
          <h3>Sweets</h3>${items(sweets)}
          <h3>Evening</h3>${items(evening)}
          <p class="cm-price">Free · Unlimited refills<small lang="ko">전 메뉴 무료 · 리필 무제한</small></p>
        </div>
      </section>
      <div class="cm-letter">${cafeCup}${letter}</div>
    </div>`
  parent.append(menu)
  menu.onclick=event=>{
    event.stopPropagation()
    if(!(event.target instanceof Element))return
    if(event.target===menu||event.target.closest('.cm-close'))return menu.close()
    const choice=event.target.closest('[data-serving]')?.getAttribute('data-serving')
    if(!choice)return
    menu.close()
    onPick(choice)
  }
  menu.onkeydown=event=>event.stopPropagation()
  return {
    open(key){
      for(const item of menu.querySelectorAll('[data-serving]')){
        item.setAttribute('aria-pressed',String(item.getAttribute('data-serving')===key))
      }
      if(!menu.open){
        menu.showModal()
        menu.focus({preventScroll:true})
      }
      menu.querySelector('.cm-spread').scrollTop=0
    },
    destroy(){
      menu.close()
      menu.remove()
    }
  }
}
Object.assign(window,{cafeCup,createCafeMenu})
