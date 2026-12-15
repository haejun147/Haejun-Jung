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
  const bio = "What if what we take for granted isn't true? I often wonder what opportunities we miss simply because we never question our assumptions. Entrepreneurs sometimes see potential where others see little promise. My research explores how they recognize these contrarian opportunities and develop strategies to overcome the skepticism and other barriers they face in pursuing them.";
  const transcript = "<p>Haejun Jung</p><p>hgu.haejun@gmail.com</p><p>RESEARCH INTERESTS</p><p>Entrepreneurial Decision-Making; Entrepreneurial Strategy; Contrarian Entrepreneurship</p><p>ACADEMIC AFFILIATION</p><p>MIT | Visiting Ph.D. Student at Sloan School of Management, 2026–2027</p><p>EDUCATION</p><p>HGU | B.S. in Entrepreneurship (cum laude), 2020</p><p>KAIST | M.S. in Business and Technology Management (high honor), 2022</p><p>KAIST | Ph.D. in in Business and Technology Management, 2023–2027 (expected)</p><p>WORKING PAPERS</p><p>[1] Kim, D., Jung, H., Kim, W., Chatterji, A., &amp; Cho, S. (2024). Unpacking the</p><p>Entrepreneurial Process after Failure: The Role of Attribution and Behavioral Responses</p><p>to Entrepreneurial Failure, 2nd R&amp;R at Strategic Entrepreneurship Journal</p><p>[2] Jung, H., Lee, J., Lee, S., &amp; Chung, D. (2025). Predicting Consumer Preferences for</p><p>New Product Development Using Large Language Models, 2nd R&amp;R</p><p>[3] Jung, H. &amp; Kim, W. (2026). Prior Government Funding Experience and Subsequent</p><p>Startup Performance after Business Failure, Under Review</p><p>WORK IN PROGRESS</p><p>[4] Jung, H. (2026). The Origins of Contrarian Entrepreneurship Data Collection</p><p>[5] Jung, H. (2026). Age and Contrarian Belief</p><p>PEER-REVIED PUBLICATIONS</p><p>[6] Chung, D., Jung, H., &amp; Lee, Y. (2022). Investigating the Relationship of High-Tech</p><p>Entrepreneurship and Innovation Efficacy: The Moderating Role of Absorptive Capacity,</p><p>Technovation</p><p>[7] Jung, H., Lee, C., &amp; Chung, D. (2019). The Paradox of Regulation: The Moderating</p><p>Effect of the Regulatory Environment on the Relationship between Technological</p><p>Entrepreneurship and Nation-Level Innovation, Innovation Studies</p><p>[8] Jung, H., Kim, Y., &amp; Chung, D. (2019). The Effect of Intellectual Property-Based</p><p>Startups on Employment, Innovation Studies</p><p>BOOK</p><p>[9] Lee, J &amp; Jung, H. (2026). You Can Build an AI Chatbot, Easyspub.</p><p>EXPERIENCE</p><p>Flat Music / CSO, 2024-2025</p><p>- Developed the go-to-market strategy for an AI-based music coaching service.</p><p>- Secured over $100,000 in government funding.</p><p>- Won awards in multiple startup pitch competitions.</p><p>Bluepoint Partners (Startup Accelerator) / RA, 2022-2023</p><p>- Met with numerous startup founders.</p><p>- Identified promising early-stage startups for potential investment.</p><p>- Prepared investment review reports and supported startups in preparing for demo days.</p><p>Republic of Korea Navy / Sergeant, 2015-2017</p><p>- Led a squad of enlisted sailors as squad leader and coordinated bridge-to-deck</p><p>communications during warship docking and departure operations.</p><p>- Served as a Chinese-language interpreter and administrative clerk.</p><p>RESEARCH PROJECTS</p><p>[1] Hyper-Real Project: Spatial Computing (ETRI)</p><p>[2] HBM Innovation in China, Hanyang University</p><p>[3] Smart Education and Digital Healthcare Innovations in China (STEPI)</p><p>AWARDS AND HONORS</p><p>Recipient, Younghan Kim’s Global Leader Scholarship, KAIST ($4,000)                  2024</p><p>Winner, Outstanding Paper Award, KMAC Consulting Group                               2023</p><p>Recipient, National Research Foundation of Korea ($40,000 / 2 years)                 2023</p><p>Winner, Global Leadership Award, KAIST                                               2023</p><p>Winner, Best Paper Award, KSIOME                                                     2022</p><p>Winner, Best Paper Award, National Research Foundation of Korea                      2022</p><p>Winner, Academic Excellence Award (High honor, top 10%), KAIST                       2022</p><p>Winner, Best Paper Award, Korea Corporate Governance Service                         2021</p><p>Recipient, Scholarship, Hyundai &amp; Kia (HKASA)                                        2021</p><p>Winner, Best Paper Award, IITP &amp; KOTIS                                               2019</p><p>Recipient, Joshua Scholarship, HGU                                              2017-2019</p><p>Commander Award, Republic of Korea Navy                                       2016</p><p>Recipient, Scholarship, Korea Ministry of Education                      2014-2019</p><p>INVITED PRESENTATIONS AND CONFERENCES</p><p>2025 Strategic Entrepreneurship Journal PDW, Singapore; DRUID, Toronto; Strategic</p><p>Management Society, San Francisco (withdrawn)</p><p>2024 Korea Society for Innovation &amp; Economics, Jeju.</p><p>2023 Strategic Management Society, Toronto; Korea Management Association Consulting</p><p>Group, Seoul.</p><p>2022 DRUID, Copenhagen; Academy of Management Annual Meeting, Seattle; Korea</p><p>Society for Innovation Management &amp; Economics, Jeju.</p><p>2021 Korea Research Institute for Vocational Education &amp; Training, Sejong.</p><p>2020 Korea Society for innovation Management &amp; Economics, Jeju.</p><p>2019 Korea Entrepreneurship Society, Daejeon; Korea Technology Innovation Society,</p><p>Jeju.</p><p>INVITED LECTURES</p><p>2026 UNIST, Why Great Technologies Fail: The Paradox of Technology Entrepreneurship</p><p>(Undergraduate)</p><p>2025 Hanyang University ERICA, AI in Research Process (Graduate), Chungnam National</p><p>University, Understanding Startups from Different Angles (Undergraduate), Hanyang</p><p>University ERICA, Generative AI and Academic Research (Graduate), KAIST, Inside the</p><p>Investor’s Mind: Evaluating Early-Stage Startups (Undergraduate)</p>";
  const css = `
  #study-view {position:fixed;inset:0;z-index:100;box-sizing:border-box;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:0;color:#f5eee2;background:radial-gradient(ellipse at 50% 20%,#33271f 0%,#181512 46%,#0c0c0d 90%);font:16px/1.5 Arial,sans-serif;overscroll-behavior:contain;overflow:auto;text-align:left;color-scheme:dark}
  #study-view::backdrop{background:#0d0b0a}
  #study-view *{box-sizing:border-box}
  #study-view :is(a,button){font:inherit;color:inherit;cursor:pointer;text-decoration:none;touch-action:manipulation;background:none;border:none;padding:0;letter-spacing:normal}
  #study-view :is(a,button):hover{color:#ffd49b}
  #study-view :focus-visible{outline:2px solid #ffda9c;outline-offset:3px}
  #study-view .s-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 4vw;height:76px;background:linear-gradient(#100f0ef5,#100f0ed9);backdrop-filter:blur(15px);border-bottom:1px solid #efdbb31c;font-size:14px}
  #study-view .s-top :is(a,button){display:flex;align-items:center;gap:10px;min-height:44px}
  #study-view .s-top span{font:22px Georgia,serif}
  #study-view .s-copy{width:min(90%,900px);margin:0 auto;padding:6vh 0 12vh}
  #study-view h2,#study-view h3{font:normal clamp(42px,6vw,80px)/1.1 Georgia,serif;letter-spacing:-.04em;margin:0 0 .7em;color:inherit}
  #study-view h3{font-size:clamp(26px,3vw,34px);margin-top:1.8em}
  #study-view .s-bio{display:flex;flex-direction:column;justify-content:center;min-height:calc(100% - 76px);max-width:800px}
  #study-view .s-bio h2{font-size:clamp(38px,5.4vw,78px);text-wrap:balance}
  #study-view .s-bio p{margin:0;font:clamp(19px,2vw,26px)/1.7 Georgia,serif;color:#d3c5b3}
  #study-view .s-cv img{display:block;width:100%;height:auto;margin-bottom:25px;box-shadow:0 16px 45px #0006}
  #study-view .s-reader{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  @media(max-width:600px){#study-view .s-top{font-size:13px}#study-view .s-top span{font-size:18px}#study-view .s-copy{width:88%}#study-view .s-cv{width:96%}}
  @media(prefers-reduced-motion:no-preference){#study-view[open]{animation:study-enter .38s ease-out}@keyframes study-enter{from{opacity:0;transform:translateY(8px)}}}
  `;
  const style=document.createElement('link');
  style.rel='stylesheet';
  style.href='/assets/study/exhibits.css?v=coffee1';
  document.head.append(style);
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
  function library() {
    const shelf = (caption,indices) => `<section class="s-shelf"><small>${caption}</small>${indices.map(i=>
      `<button class="s-volume" data-work="${i}" aria-label="${works[i].title}"><span class="s-cover cover-${i}">${covers[i]}</span></button>`
    ).join('')}</section>`;
    return `<div class="s-shelves">${shelf('Publications',[0,1,2,3])}${shelf('Working papers',[4,5,6])}</div>
      <dialog class="s-book-info" aria-labelledby="paper-title"></dialog>`;
  }
  function browse(dialog) {
    const info=dialog.querySelector('.s-book-info');
    dialog.querySelectorAll('[data-work]').forEach(book=>book.onclick=()=>{
      const w=works[book.dataset.work];
      info.innerHTML=`<button>Close ×</button><small>${w.kind} · ${w.year}</small><h3 id="paper-title">${w.title}</h3>
        <p>${w.authors}</p><p><em>${w.publisher}</em></p>
        ${w.links.map(link=>`<a href="${link.url}" target="_blank" rel="noopener noreferrer">${link.label} ↗</a>`).join('')}`;
      info.querySelector('button').onclick=()=>info.close();
      info.showModal();
    });
  }
  function gallery(dialog,initial) {
    const wall = dialog.querySelector('.s-wall');
    const exhibit = wall.parentElement;
    const counter = dialog.querySelector('[aria-live]');
    const expand=dialog.querySelector('.s-expand');
    let index = 0, start;
    function enlarge(value) {
      exhibit.classList.toggle('enlarged', value);
      expand.textContent=value?'Return to wall':'Look closer';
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
  window.showStudyContent = function(key,onClose,initial=0) {
    const title = {gallery:'Gallery',cv:'Curriculum vitae',about:'About',library:'Library',coffee:'Let’s grab coffee'}[key];
    if(!title || document.getElementById('study-view'))return;
    const dialog=document.createElement('dialog');
    dialog.id='study-view';
    dialog.setAttribute('aria-label',title);
    const right = key==='cv'?'<a href="/Haejun_Jung_CV_261203.pdf" download>Download PDF ↓</a>':
      key==='gallery'?'<span aria-live="polite"></span>':key==='library'?'<span>Library</span>':'<span>Haejun Jung</span>';
    const split=bio.indexOf('?')+1;
    const body=key==='about'?'<article class="s-copy s-bio"><h2>'+bio.slice(0,split)+'</h2><p>'+bio.slice(split)+'</p></article>':
      key==='coffee'?`<article class="s-copy s-bio s-coffee">
        <svg aria-hidden="true" width="56" height="46" viewBox="0 0 56 46" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <path d="M15 13C19 9 11 8 15 4M23 13C27 9 19 8 23 2M31 13C35 9 27 8 31 4M6 18H40Q39 38 23 38T6 18ZM40 20C54 16 52 31 36 31M2 42H46"/>
        </svg>
        <h2>${title}</h2>
        <p>I’d love to get to know you and hear about what you do. Maybe over coffee, we could talk about how we might change a little corner of the world together.</p>
        <a href="mailto:hgu.haejun@gmail.com?subject=Coffee%20chat">hgu.haejun@gmail.com<span aria-hidden="true">↗</span></a>
        <a href="https://www.linkedin.com/in/haejun-jung-662430208/" target="_blank" rel="noopener noreferrer">Connect on LinkedIn<span aria-hidden="true">↗</span></a>
      </article>`:
      key==='library'?library():
      key==='cv'?'<div class="s-copy s-cv">'+[1,2,3].map(n=>'<img width="1063" height="1375" alt="Curriculum vitae, page '+n+' of 3" src="'+assets+'cv-261203/page-'+n+'.png">').join('')+'<div class="s-reader">'+transcript+'</div></div>':
      '<div class="s-exhibit"><div class="s-wall"></div><div class="s-controls"><button class="s-prev" aria-label="Previous photograph">←</button><button class="s-expand">Look closer</button><button class="s-next" aria-label="Next photograph">→</button></div></div>';
    dialog.innerHTML='<style>'+css+'</style><div class="s-top"><button autofocus>← Back to study</button>'+right+'</div>'+body;
    dialog.querySelector('.s-top button').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{dialog.remove();onClose?.()},{once:true});
    document.body.append(dialog);
    dialog.showModal();
    if(key==='gallery')gallery(dialog,initial);
    if(key==='library')browse(dialog);
  };
})();
