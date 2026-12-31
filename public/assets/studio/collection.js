(() => {
  const assets = '/assets/homepage/';
  const works = [
  {
    "id": "innovation-efficacy",
    "kind": "Article",
    "year": "2022",
    "title": "Investigating the Relationship of High-Tech Entrepreneurship and Innovation Efficacy: The Moderating Role of Absorptive Capacity",
    "main": "Investigating the Relationship of High-Tech Entrepreneurship and Innovation Efficacy",
    "subtitle": "The Moderating Role of Absorptive Capacity",
    "authors": "Chung, D., Jung, H., & Lee, Y.",
    "publisher": "Technovation",
    "links": [
      {
        "label": "View article",
        "url": "https://doi.org/10.1016/j.technovation.2021.102393"
      }
    ]
  },
  {
    "id": "regulation",
    "kind": "Article",
    "year": "2019",
    "title": "The Paradox of Regulation: The Moderating Effect of the Regulatory Environment on the Relationship between Technological Entrepreneurship and Nation-Level Innovation",
    "main": "The Paradox of Regulation",
    "subtitle": "The Moderating Effect of the Regulatory Environment on the Relationship between Technological Entrepreneurship and Nation-Level Innovation",
    "authors": "Jung, H., Lee, C., & Chung, D.",
    "publisher": "Innovation Studies",
    "links": [
      {
        "label": "View article",
        "url": "https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART002495311"
      }
    ]
  },
  {
    "id": "intellectual-property",
    "kind": "Article",
    "year": "2019",
    "title": "The Effect of Intellectual Property-Based Startups on Employment",
    "main": "The Effect of Intellectual Property-Based Startups on Employment",
    "subtitle": "",
    "authors": "Jung, H., Kim, Y., & Chung, D.",
    "publisher": "Innovation Studies",
    "links": [
      {
        "label": "View article",
        "url": "https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART002525652"
      }
    ]
  },
  {
    "id": "ai-chatbot",
    "kind": "Book",
    "year": "2026",
    "title": "된다! 제미나이, 클로드, 챗GPT AI 챗봇 만들기",
    "main": "You Can Build an AI Chatbot",
    "subtitle": "",
    "authors": "Lee, J., & Jung, H.",
    "publisher": "Easyspub",
    "links": [
      {
        "label": "View book",
        "url": "https://kobic.net/book/bookInfo/view.do?isbn=9791163038344"
      }
    ]
  },
  {
    "id": "after-failure",
    "kind": "Working paper",
    "year": "2024",
    "title": "Unpacking the Entrepreneurial Process after Failure: The Role of Attribution and Behavioral Responses to Entrepreneurial Failure",
    "authors": "Kim, D., Jung, H., Kim, W., Chatterji, A., & Cho, S.",
    "publisher": "",
    "links": []
  },
  {
    "id": "funding-failure",
    "kind": "Working paper",
    "year": "2026",
    "title": "Prior Government Funding Experience and Subsequent Startup Performance after Business Failure",
    "authors": "Jung, H., & Kim, W.",
    "publisher": "",
    "links": []
  },
  {
    "id": "immigrant-entry",
    "kind": "Working paper",
    "year": "2026",
    "title": "Immigrant-Founded Startups and Contrarian Market Entry",
    "authors": "Jung, H.",
    "publisher": "",
    "links": []
  }
];
  const photos = [
  "A statue on an island across the water beneath scattered clouds",
  "Mountains and forest reflected in a still lake",
  "Fountains and a palm-lined stone courtyard in sunlight",
  "A baseball field and stadium with a mountain beyond the stands",
  "White domes and a minaret beside a patterned courtyard",
  "A meeting room overlooking the water",
  "A city skyline across the water under a cloudy blue sky",
  "Swimmers in a turquoise cove between rocky cliffs",
  "A green city park beneath a clear blue sky",
  "Pedestrians and illuminated billboards on a busy city street",
  "An outdoor amphitheater surrounded by red rock formations",
  "People reading in a grand hall with arched windows",
  "A city skyline and green landscape seen through a window",
  "An illuminated observation tower against the evening sky",
  "A narrow stone passage opening toward distant rolling hills",
  "A broad waterfall with mist and a rainbow",
  "Colorful waterfront buildings and boats along a canal",
  "A broad-canopied tree standing alone on a green lawn",
  "Coconuts and tropical plants beside a roadside stall"
];
  const number = n => String(n).padStart(2,'0');
  // Existing library artwork in the same order as works.
  const covers = [
    `<span class="cover-edition">Technovation<span>2022</span></span><span class="cover-title">Entrepreneurship<br>&amp; Innovation</span><span class="cover-subtitle">The role of absorptive capacity</span><svg class="cover-motif" viewBox="0 0 220 220" fill="none" stroke="currentColor" stroke-width="0.7" aria-hidden="true"><ellipse cx="110" cy="110" rx="7.0" ry="98" transform="rotate(0.0 110 110)"/><ellipse cx="110" cy="110" rx="10.1" ry="98" transform="rotate(3.7 110 110)"/><ellipse cx="110" cy="110" rx="13.2" ry="98" transform="rotate(7.4 110 110)"/><ellipse cx="110" cy="110" rx="16.3" ry="98" transform="rotate(11.100000000000001 110 110)"/><ellipse cx="110" cy="110" rx="19.4" ry="98" transform="rotate(14.8 110 110)"/><ellipse cx="110" cy="110" rx="22.5" ry="98" transform="rotate(18.5 110 110)"/><ellipse cx="110" cy="110" rx="25.6" ry="98" transform="rotate(22.200000000000003 110 110)"/><ellipse cx="110" cy="110" rx="28.7" ry="98" transform="rotate(25.900000000000002 110 110)"/><ellipse cx="110" cy="110" rx="31.8" ry="98" transform="rotate(29.6 110 110)"/><ellipse cx="110" cy="110" rx="34.900000000000006" ry="98" transform="rotate(33.300000000000004 110 110)"/><ellipse cx="110" cy="110" rx="38.0" ry="98" transform="rotate(37.0 110 110)"/><ellipse cx="110" cy="110" rx="41.1" ry="98" transform="rotate(40.7 110 110)"/><ellipse cx="110" cy="110" rx="44.2" ry="98" transform="rotate(44.400000000000006 110 110)"/><ellipse cx="110" cy="110" rx="47.300000000000004" ry="98" transform="rotate(48.1 110 110)"/><ellipse cx="110" cy="110" rx="50.4" ry="98" transform="rotate(51.800000000000004 110 110)"/><ellipse cx="110" cy="110" rx="53.5" ry="98" transform="rotate(55.5 110 110)"/><ellipse cx="110" cy="110" rx="56.6" ry="98" transform="rotate(59.2 110 110)"/><ellipse cx="110" cy="110" rx="59.7" ry="98" transform="rotate(62.900000000000006 110 110)"/><ellipse cx="110" cy="110" rx="62.800000000000004" ry="98" transform="rotate(66.60000000000001 110 110)"/><ellipse cx="110" cy="110" rx="65.9" ry="98" transform="rotate(70.3 110 110)"/><ellipse cx="110" cy="110" rx="69.0" ry="98" transform="rotate(74.0 110 110)"/><ellipse cx="110" cy="110" rx="72.10000000000001" ry="98" transform="rotate(77.7 110 110)"/><ellipse cx="110" cy="110" rx="75.2" ry="98" transform="rotate(81.4 110 110)"/><ellipse cx="110" cy="110" rx="78.3" ry="98" transform="rotate(85.10000000000001 110 110)"/><ellipse cx="110" cy="110" rx="81.4" ry="98" transform="rotate(88.80000000000001 110 110)"/><ellipse cx="110" cy="110" rx="84.5" ry="98" transform="rotate(92.5 110 110)"/><ellipse cx="110" cy="110" rx="87.60000000000001" ry="98" transform="rotate(96.2 110 110)"/><ellipse cx="110" cy="110" rx="90.7" ry="98" transform="rotate(99.9 110 110)"/><ellipse cx="110" cy="110" rx="93.8" ry="98" transform="rotate(103.60000000000001 110 110)"/><ellipse cx="110" cy="110" rx="96.9" ry="98" transform="rotate(107.30000000000001 110 110)"/></svg>`,
    `<span class="cover-edition">Innovation Studies<span>2019</span></span><span class="cover-title">The Paradox<br>of <em>Regulation</em></span><svg class="cover-motif" viewBox="0 0 220 220" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><path fill="#141414" d="M65 40 205 10v200l-52-17V88L65 111z"/><path fill="#fff0d7" d="M15 56 155 103v72L15 214z"/></svg>`,
    `<span class="cover-edition">Innovation Studies<span>2019</span></span><span class="cover-title">Intellectual<br>Property &amp;<br>Employment</span><svg class="cover-motif" viewBox="0 0 220 220" fill="currentColor" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><rect x="10" y="10" width="38" height="38"/><rect x="50" y="10" width="38" height="38"/><rect x="90" y="10" width="38" height="38"/><rect x="130" y="10" width="38" height="38"/><rect x="10" y="50" width="38" height="38"/><rect x="50" y="50" width="38" height="38"/><rect x="90" y="50" width="38" height="38"/><rect x="170" y="50" width="38" height="38"/><rect x="10" y="90" width="38" height="38"/><rect x="50" y="90" width="38" height="38"/><rect x="130" y="90" width="38" height="38"/><rect x="170" y="90" width="38" height="38"/><rect x="10" y="130" width="38" height="38"/><rect x="90" y="130" width="38" height="38"/><rect x="130" y="130" width="38" height="38"/><rect x="170" y="130" width="38" height="38"/><rect x="10" y="170" width="38" height="38"/><rect x="50" y="170" width="38" height="38"/><rect x="90" y="170" width="38" height="38"/><rect x="130" y="170" width="38" height="38"/><rect x="170" y="170" width="38" height="38"/></svg>`,
    `<img class="book-original" src="/assets/homepage/book_updated.png" alt="된다! 제미나이, 클로드, 챗GPT AI 챗봇 만들기 — original book cover" loading="lazy" decoding="async" width="864" height="1168">`,
    `<span class="cover-edition">Working paper<span>2024</span></span><span class="cover-title">Failure Attribution<br>&amp; Strategy Change</span><svg class="cover-motif" viewBox="0 0 220 220" fill="none" aria-hidden="true"><path fill="#23133f" stroke="none" d="M26 36C163-15 229 49 207 137S84 243 30 183-8 78 26 36Z"/><g fill="none" stroke="#fff0d7" stroke-width="1.05"><path d="M14.00 22.00 C220.00 -28.00 245.00 130.00 155.00 204.00 C49.00 247.00 -22.00 117.00 14.00 22.00Z"/><path d="M15.69 22.54 C218.85 -27.41 244.54 130.64 154.03 203.77 C48.49 245.67 -21.10 116.69 15.69 22.54Z"/><path d="M17.38 23.08 C217.69 -26.82 244.08 131.28 153.05 203.54 C47.97 244.33 -20.21 116.38 17.38 23.08Z"/><path d="M19.08 23.62 C216.54 -26.23 243.62 131.92 152.08 203.31 C47.46 243.00 -19.31 116.08 19.08 23.62Z"/><path d="M20.77 24.15 C215.38 -25.64 243.15 132.56 151.10 203.08 C46.95 241.67 -18.41 115.77 20.77 24.15Z"/><path d="M22.46 24.69 C214.23 -25.05 242.69 133.21 150.13 202.85 C46.44 240.33 -17.51 115.46 22.46 24.69Z"/><path d="M24.15 25.23 C213.08 -24.46 242.23 133.85 149.15 202.62 C45.92 239.00 -16.62 115.15 24.15 25.23Z"/><path d="M25.85 25.77 C211.92 -23.87 241.77 134.49 148.18 202.38 C45.41 237.67 -15.72 114.85 25.85 25.77Z"/><path d="M27.54 26.31 C210.77 -23.28 241.31 135.13 147.21 202.15 C44.90 236.33 -14.82 114.54 27.54 26.31Z"/><path d="M29.23 26.85 C209.62 -22.69 240.85 135.77 146.23 201.92 C44.38 235.00 -13.92 114.23 29.23 26.85Z"/><path d="M30.92 27.38 C208.46 -22.10 240.38 136.41 145.26 201.69 C43.87 233.67 -13.03 113.92 30.92 27.38Z"/><path d="M32.62 27.92 C207.31 -21.51 239.92 137.05 144.28 201.46 C43.36 232.33 -12.13 113.62 32.62 27.92Z"/><path d="M34.31 28.46 C206.15 -20.92 239.46 137.69 143.31 201.23 C42.85 231.00 -11.23 113.31 34.31 28.46Z"/><path d="M36.00 29.00 C205.00 -20.33 239.00 138.33 142.33 201.00 C42.33 229.67 -10.33 113.00 36.00 29.00Z"/><path d="M37.69 29.54 C203.85 -19.74 238.54 138.97 141.36 200.77 C41.82 228.33 -9.44 112.69 37.69 29.54Z"/><path d="M39.38 30.08 C202.69 -19.15 238.08 139.62 140.38 200.54 C41.31 227.00 -8.54 112.38 39.38 30.08Z"/><path d="M41.08 30.62 C201.54 -18.56 237.62 140.26 139.41 200.31 C40.79 225.67 -7.64 112.08 41.08 30.62Z"/><path d="M42.77 31.15 C200.38 -17.97 237.15 140.90 138.44 200.08 C40.28 224.33 -6.74 111.77 42.77 31.15Z"/><path d="M44.46 31.69 C199.23 -17.38 236.69 141.54 137.46 199.85 C39.77 223.00 -5.85 111.46 44.46 31.69Z"/><path d="M46.15 32.23 C198.08 -16.79 236.23 142.18 136.49 199.62 C39.26 221.67 -4.95 111.15 46.15 32.23Z"/><path d="M47.85 32.77 C196.92 -16.21 235.77 142.82 135.51 199.38 C38.74 220.33 -4.05 110.85 47.85 32.77Z"/><path d="M49.54 33.31 C195.77 -15.62 235.31 143.46 134.54 199.15 C38.23 219.00 -3.15 110.54 49.54 33.31Z"/><path d="M51.23 33.85 C194.62 -15.03 234.85 144.10 133.56 198.92 C37.72 217.67 -2.26 110.23 51.23 33.85Z"/><path d="M52.92 34.38 C193.46 -14.44 234.38 144.74 132.59 198.69 C37.21 216.33 -1.36 109.92 52.92 34.38Z"/><path d="M54.62 34.92 C192.31 -13.85 233.92 145.38 131.62 198.46 C36.69 215.00 -0.46 109.62 54.62 34.92Z"/><path d="M56.31 35.46 C191.15 -13.26 233.46 146.03 130.64 198.23 C36.18 213.67 0.44 109.31 56.31 35.46Z"/><path d="M58.00 36.00 C190.00 -12.67 233.00 146.67 129.67 198.00 C35.67 212.33 1.33 109.00 58.00 36.00Z"/><path d="M59.69 36.54 C188.85 -12.08 232.54 147.31 128.69 197.77 C35.15 211.00 2.23 108.69 59.69 36.54Z"/><path d="M61.38 37.08 C187.69 -11.49 232.08 147.95 127.72 197.54 C34.64 209.67 3.13 108.38 61.38 37.08Z"/><path d="M63.08 37.62 C186.54 -10.90 231.62 148.59 126.74 197.31 C34.13 208.33 4.03 108.08 63.08 37.62Z"/><path d="M64.77 38.15 C185.38 -10.31 231.15 149.23 125.77 197.08 C33.62 207.00 4.92 107.77 64.77 38.15Z"/><path d="M66.46 38.69 C184.23 -9.72 230.69 149.87 124.79 196.85 C33.10 205.67 5.82 107.46 66.46 38.69Z"/><path d="M68.15 39.23 C183.08 -9.13 230.23 150.51 123.82 196.62 C32.59 204.33 6.72 107.15 68.15 39.23Z"/><path d="M69.85 39.77 C181.92 -8.54 229.77 151.15 122.85 196.38 C32.08 203.00 7.62 106.85 69.85 39.77Z"/><path d="M71.54 40.31 C180.77 -7.95 229.31 151.79 121.87 196.15 C31.56 201.67 8.51 106.54 71.54 40.31Z"/><path d="M73.23 40.85 C179.62 -7.36 228.85 152.44 120.90 195.92 C31.05 200.33 9.41 106.23 73.23 40.85Z"/><path d="M74.92 41.38 C178.46 -6.77 228.38 153.08 119.92 195.69 C30.54 199.00 10.31 105.92 74.92 41.38Z"/><path d="M76.62 41.92 C177.31 -6.18 227.92 153.72 118.95 195.46 C30.03 197.67 11.21 105.62 76.62 41.92Z"/><path d="M78.31 42.46 C176.15 -5.59 227.46 154.36 117.97 195.23 C29.51 196.33 12.10 105.31 78.31 42.46Z"/><path d="M80.00 43.00 C175.00 -5.00 227.00 155.00 117.00 195.00 C29.00 195.00 13.00 105.00 80.00 43.00Z"/></g></svg>`,
    `<span class="cover-edition">Working paper<span>2026</span></span><span class="cover-title">Government Funding<br>&amp; Startup Failure</span><svg class="cover-motif" viewBox="0 0 220 220" fill="none" aria-hidden="true"><g stroke="none"><path fill="#072f2b" d="M12 49 108 8l98 42v153l-65 18V89l-33-14-31 14v114l-65-27Z"/><path fill="#fff0d7" d="m12 49 96 40 98-39-98-42Z"/><path fill="#fff0d7" d="M33 111 105 80l73 31v79l-36 16v-73l-37-16-36 16v73l-36-16Z"/><path fill="#083c33" d="m105 117 37 16v73l-37-16Z"/><path fill="#fff0d7" d="m64 173 41-17 41 17-41 18Z"/><path fill="#083c33" d="m64 173 41 18v29l-41-18Z"/><path fill="#02271f" d="m105 191 41-18v29l-41 18Z"/></g></svg>`,
    `<span class="cover-edition">Working paper<span>2026</span></span><span class="cover-title">Immigrants &amp;<br>Contrarian<br>Opportunities</span><svg class="cover-motif" viewBox="0 0 220 220" fill="none" aria-hidden="true"><defs><clipPath id="contrarian-bands"><rect x="5" y="5" width="210" height="210"/></clipPath></defs><g clip-path="url(#contrarian-bands)" stroke="none"><path fill="#171717" d="M-35 -48 110 22 255 -48v25L110 47-35 -23Z"/><path fill="#171717" d="M-35 -6 110 64 255 -6v25L110 89-35 19Z"/><path fill="#171717" d="M-35 36 110 106 255 36v25L110 131-35 61Z"/><path fill="#171717" d="M-35 78 110 148 255 78v25L110 173-35 103Z"/><path fill="#171717" d="M-35 120 110 190 255 120v25L110 215-35 145Z"/><path fill="#171717" d="M-35 162 110 232 255 162v25L110 257-35 187Z"/><path fill="#171717" d="M-35 204 110 274 255 204v25L110 299-35 229Z"/><path fill="#fff0d7" d="m44 177 66-93 66 93-39-15-27-38-27 38Z"/></g></svg>`
  ];
  function binding(i,detail=false) {
    // The banded cover's SVG clip path needs a separate ID in the reading copy.
    const art=detail?covers[i].replaceAll('contrarian-bands','contrarian-bands-detail'):covers[i];
    return `<span class="s-binding" aria-hidden="true"><span class="s-cover cover-${i}">${art}</span></span>`;
  }
  function library() {
    const shelf = (caption,indices) => `<section class="s-shelf"><h2>${caption}</h2>${indices.map(i=>
      `<button class="s-volume" data-work="${i}" aria-haspopup="dialog" aria-label="${works[i].title}">
        <span class="s-plinth" aria-hidden="true"></span>
        <span class="s-rest" aria-hidden="true"></span>
        ${binding(i)}
      </button>`
    ).join('')}</section>`;
    return `<div class="s-shelves">${shelf('Publications',[0,1,2,3])}${shelf('Working papers',[4,5,6])}</div>
      <dialog class="s-book-info" aria-labelledby="paper-title"></dialog>`;
  }
  function browse(dialog) {
    const info=dialog.querySelector('.s-book-info');
    dialog.querySelectorAll('[data-work]').forEach(book=>book.onclick=()=>{
      const i=book.dataset.work,w=works[i];
      const [title,subtitle]=w.title.split(': ');
      info.innerHTML=`<button class="s-close" aria-label="Close details" autofocus></button>
        <article>
        ${binding(i,true)}
        <div>
        <small>${w.kind} &nbsp;·&nbsp; ${w.year}</small>
        <h3 id="paper-title">${title}${subtitle?`: <span>${subtitle}</span>`:''}</h3>
        <p>${w.authors}</p>
        ${w.publisher?`<p><em>${w.publisher}</em></p>`:''}
        ${w.links.map(link=>`<a href="${link.url}" target="_blank" rel="noopener noreferrer">${link.label}</a>`).join('')}
        </div></article>`;
      info.querySelector('button').onclick=()=>info.close();
      info.showModal();
      info.scrollTop=0;
    });
  }
  const expandIcon='M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5';
  const shrinkIcon='M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5';
  function gallery(dialog,initial) {
    const wall = dialog.querySelector('.s-wall');
    const exhibit = wall.parentElement;
    const counter = dialog.querySelector('.s-top [aria-live]');
    const expand=dialog.querySelector('.s-expand');
    let index = 0, start;
    function enlarge(value) {
      exhibit.classList.toggle('enlarged', value);
      expand.setAttribute('aria-label', value?'Exit full view':'Enlarge photograph');
      expand.querySelector('path').setAttribute('d', value?shrinkIcon:expandIcon);
    }
    function select(next) {
      index = (next + photos.length) % photos.length;
      counter.textContent = number(index+1)+' / '+photos.length;
      frames.forEach((frame,i)=>{
        const pos=(i-index+photos.length+radius)%photos.length-radius;
        if(Math.abs(pos)>2)frame.style.transition='none';
        else frame.style.removeProperty('transition');
        frame.style.setProperty('--pos',pos);
        frame.inert=Math.abs(pos)>1;
        frame.tabIndex=pos===0?0:-1;
        if(pos===0)frame.setAttribute('aria-current','true');
        else frame.removeAttribute('aria-current');
        if(Math.abs(pos)<=2){
          const image=frame.querySelector('img');
          if(!image.src)image.src=assets+'gallery/'+number(i+1)+'-large.jpg';
        }
      });
    }
    const radius=Math.floor(photos.length/2);
    const frames=photos.map((alt,i)=>{
      const frame=document.createElement('button');
      frame.className='s-frame';
      frame.setAttribute('aria-label','View photograph '+(i+1)+': '+alt);
      frame.innerHTML=`<img alt="${alt}" draggable="false"><small>${number(i+1)}</small>`;
      frame.onclick=()=>i===index?enlarge(!exhibit.classList.contains('enlarged')):select(i);
      wall.append(frame);
      return frame;
    });
    dialog.querySelector('.s-prev').onclick=()=>select(index-1);
    dialog.querySelector('.s-next').onclick=()=>select(index+1);
    expand.onclick=()=>enlarge(!exhibit.classList.contains('enlarged'));
    dialog.addEventListener('cancel',e=>{
      if(exhibit.classList.contains('enlarged')){e.preventDefault();enlarge(false)}
    });
    let wheelTime=-Infinity;
    wall.addEventListener('wheel',e=>{
      const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(e.ctrlKey||Math.abs(delta)<8||performance.now()-wheelTime<650)return;
      wheelTime=performance.now();
      select(index+Math.sign(delta));
    },{passive:true});
    dialog.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        select(index+(e.key==='ArrowLeft'?-1:1));
      }
    });
    let dragged = false;
    wall.addEventListener('pointerdown',e=>{
      dragged=false;
      start=e.isPrimary && e.button===0?e:null;
      if(start)e.target.setPointerCapture(e.pointerId);
    });
    wall.addEventListener('pointercancel',()=>{start=null});
    wall.addEventListener('pointerup',e=>{
      if(!start)return;
      const dx=e.clientX-start.clientX;
      dragged=Math.abs(dx)>35 && Math.abs(dx)>Math.abs(e.clientY-start.clientY);
      if(dragged)select(index+(dx<0?1:-1));
      start=null;
    });
    wall.addEventListener('click',e=>{if(dragged && e.detail)e.stopPropagation()},true);
    select(initial);
  }
  function galleryMarkup() {
    const control=(name,label,path)=>`<button class="s-${name}" aria-label="${label}">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${path}"/>
      </svg></button>`;
    return `<div class="s-exhibit">
      <div class="s-wall"></div>
      <div class="s-controls">
        ${control('prev','Previous photograph','M15 5.5 8.5 12 15 18.5')}
        ${control('expand','Enlarge photograph',expandIcon)}
        ${control('next','Next photograph','M9 5.5 15.5 12 9 18.5')}
      </div>
    </div>`;
  }
  window.mountCollection = function(dialog,key,initial=null) {
    const body=dialog.querySelector('.s-body');
    if(key==='library'){
      body.innerHTML=library();
      browse(dialog);
    }else if(key==='gallery'){
      const fallback=()=>{
        body.innerHTML=galleryMarkup();
        gallery(dialog,initial??0);
      };
      if(typeof window.mountMuseum==='function')return window.mountMuseum(dialog,photos,initial,fallback);
      fallback();
    }
  };
})();
