export function bedroomSvg(width: number, height: number): string {
  const louvres = Array.from({ length: 9 }, (_, i) => `<path d="M502 ${128 + i * 20}h196" stroke="#d6ecff" stroke-width="3" opacity=".4"/>`).join('')
  const stripes = Array.from({ length: 20 }, (_, i) => `<path d="M${i * 66 + 20} 0V470" stroke="#6f8fbd" stroke-width="16" opacity=".07"/>`).join('')
  const boards = Array.from({ length: 15 }, (_, i) => `M${640 + (i - 7) * 80} 590L${640 + (i - 7) * 160} 720`).join('')
  const clothes = ['#7a4a68', '#3f6f9e', '#c3d3e0', '#4d4f8a', '#8a4c5c', '#5c86ab']
    .map((c, i) => `<path d="M${182 + i * 12} 150h11l4 ${200 + ((i * 37) % 70)}h-19z" fill="${c}"/>`).join('')
  const netFolds = (side: number) =>
    [0, 1, 2, 3, 4].map((i) => `M590 74Q${590 + side * (150 + i * 26)} 180 ${590 + side * (196 + i * 14)} 520`).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 720">
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1c2542"/><stop offset="1" stop-color="#323f66"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#2f4f78"/><stop offset=".6" stop-color="#83add6"/><stop offset="1" stop-color="#567ea8"/></linearGradient>
<linearGradient id="wood" x2="0" y2="1"><stop stop-color="#3f4a6b"/><stop offset="1" stop-color="#1c233b"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#171d30"/><stop offset="1" stop-color="#2d3753"/></linearGradient>
<linearGradient id="sheet" x2="0" y2="1"><stop stop-color="#c6d6ea"/><stop offset="1" stop-color="#7f97b8"/></linearGradient>
<linearGradient id="cover" x2="0" y2="1"><stop stop-color="#5a6cab"/><stop offset="1" stop-color="#2f3c70"/></linearGradient>
<linearGradient id="glass" x2="1" y2="1"><stop stop-color="#8fb2d6"/><stop offset=".45" stop-color="#4a6a92"/><stop offset=".55" stop-color="#7fa3ca"/><stop offset="1" stop-color="#36507a"/></linearGradient>
<radialGradient id="lamp" cx=".73" cy=".56" r=".42"><stop stop-color="#cfe6ff" stop-opacity=".5"/><stop offset=".5" stop-color="#8db9f2" stop-opacity=".14"/><stop offset="1" stop-color="#8db9f2" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".52" cy=".5" r=".74"><stop offset=".46" stop-color="#03050d" stop-opacity="0"/><stop offset="1" stop-color="#03050d" stop-opacity=".82"/></radialGradient>
</defs>
<rect width="1280" height="592" fill="url(#wall)"/>${stripes}<rect y="470" width="1280" height="122" fill="#1f2947"/><path d="M0 470h1280" stroke="#4d5f8f" stroke-width="6"/>
<rect y="590" width="1280" height="130" fill="url(#floor)"/><path d="${boards}" stroke="#0f1424" stroke-width="3" fill="none" opacity=".7"/>

<rect x="482" y="98" width="236" height="226" fill="#0f1730"/><rect x="496" y="112" width="208" height="198" fill="url(#haze)"/><circle cx="650" cy="160" r="26" fill="#f0f8ff" opacity=".5"/>${louvres}<path d="M548 112v198M600 112v198M652 112v198M496 212h208" stroke="#0f1730" stroke-width="6"/>

<g><rect x="306" y="120" width="104" height="132" fill="#8fa6c6"/><rect x="316" y="130" width="84" height="112" fill="#dbe6f2"/><path d="M322 242q18-58 38-24 20-34 36 24z" fill="#f4f8fc"/><path d="M324 242q12-52 32-34l2 34z" fill="#22304f"/><circle cx="343" cy="186" r="13" fill="#5a3826"/><circle cx="376" cy="190" r="12" fill="#6f452d"/><path d="M364 186q12-22 26 2l6 36-10-26z" fill="#eef4fb"/><path d="M316 130l84 112" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M350 130l14 40-12 24 16 48" stroke="#31415f" stroke-width="2.5" fill="none"/></g>

<rect x="36" y="118" width="240" height="482" fill="url(#wood)"/><rect x="28" y="106" width="256" height="18" fill="#55648d"/><rect x="172" y="136" width="92" height="440" fill="#0a0f1e"/><path d="M172 150h92" stroke="#93a9c9" stroke-width="6"/>${clothes}
<path d="M48 136h122v440H48z" fill="#34406180"/><path d="M62 152h94v190H62zM62 360h94v200H62z" fill="none" stroke="#131a2f" stroke-width="6"/><circle cx="158" cy="352" r="7" fill="#b9cbe2"/><path d="M264 136l26 16v440l-26-16z" fill="#4a5880"/><circle cx="272" cy="356" r="6" fill="#b9cbe2"/>

<rect x="352" y="300" width="42" height="300" rx="8" fill="#4a5880"/><path d="M346 300q26-30 52 0z" fill="#5f6f9c"/>
<path d="M392 516h456v84h-16v-56H392z" fill="#33406a"/><rect x="392" y="540" width="440" height="58" fill="#060a16"/><rect x="826" y="470" width="24" height="130" rx="6" fill="#4a5880"/>
<rect x="392" y="446" width="440" height="76" rx="10" fill="url(#sheet)"/><path d="M520 440q160-24 312 4v60q-10 26-30 12-26 22-52 0-28 24-56 0-28 22-54 0-28 22-54 0-24 18-46-2-24-30-20-74z" fill="url(#cover)"/><path d="M540 462q140-18 290 4M530 490q150-14 300 2" stroke="#8ea2dc" stroke-width="3" stroke-dasharray="12 9" fill="none" opacity=".7"/>
<path d="M398 440q0-34 58-32 62-4 60 30 0 22-60 20-58 2-58-18z" fill="#dce8f5"/><path d="M410 436q40-18 92 0" stroke="#a5bad4" stroke-width="3" fill="none"/>
<g><circle cx="590" cy="70" r="16" fill="none" stroke="#c6d8ee" stroke-width="5"/><path d="M590 0v56" stroke="#c6d8ee" stroke-width="3"/><path d="M590 74Q450 170 372 520l70 6Q470 240 590 74zM590 74q140 96 262 446l-72 8Q720 240 590 74z" fill="#d5e6fa" opacity=".13"/><path d="${netFolds(1)}${netFolds(-1)}" stroke="#e3effc" stroke-width="2" fill="none" opacity=".28"/></g>

<rect x="862" y="474" width="106" height="126" fill="url(#wood)"/><rect x="854" y="466" width="122" height="12" fill="#6677a5"/><rect x="874" y="492" width="82" height="42" fill="none" stroke="#10172b" stroke-width="5"/><circle cx="915" cy="513" r="5" fill="#b9cbe2"/>
<ellipse cx="940" cy="466" rx="20" ry="6" fill="#8296bf"/><path d="M940 464v-36" stroke="#8296bf" stroke-width="7"/><path d="M910 430l14-46h32l14 46z" fill="#dcebff"/><path d="M910 430h60" stroke="#fff" stroke-width="5"/>

<ellipse cx="1118" cy="280" rx="104" ry="124" fill="#5c6da0"/><ellipse cx="1118" cy="280" rx="90" ry="110" fill="url(#glass)"/><path d="M1060 230l50-46M1070 260l78-74" stroke="#fff" stroke-width="7" opacity=".28"/><path d="M1096 400h44v34h-44z" fill="#4a5880"/>
<path d="M978 432h278l8 16H970z" fill="#7485b5"/><rect x="982" y="448" width="270" height="70" fill="url(#wood)"/><path d="M990 518h22v82h-22zM1222 518h22v82h-22z" fill="#33406a"/><rect x="998" y="458" width="112" height="48" fill="none" stroke="#10172b" stroke-width="5"/><rect x="1124" y="458" width="112" height="48" fill="none" stroke="#10172b" stroke-width="5"/><circle cx="1054" cy="482" r="6" fill="#b9cbe2"/><circle cx="1180" cy="482" r="6" fill="#b9cbe2"/>
<g><ellipse cx="1118" cy="556" rx="58" ry="12" fill="#7a5a86"/><path d="M1062 558h112v18h-112z" fill="#5c4268"/><path d="M1072 576l-6 48M1164 576l6 48" stroke="#33406a" stroke-width="9"/></g>

<ellipse cx="620" cy="686" rx="330" ry="42" fill="#3a3568"/><ellipse cx="620" cy="686" rx="298" ry="33" fill="none" stroke="#a9b8e6" stroke-width="4" stroke-dasharray="16 9"/>
<g><path d="M904 610h90l-12 92h-66z" fill="#6d7fa6"/><path d="M904 626h90M908 648h82M912 670h74M926 610l6 92M950 610v92M972 610l-6 92" stroke="#3b4a70" stroke-width="4"/><path d="M908 610l14-22 18 12 10-20 20 14 14-8 8 24z" fill="#dbe6f2"/><path d="M930 598l12 8M958 594l14 8" stroke="#22304f" stroke-width="3"/><path d="M886 694l18-12 10 16zM1002 700l16-14 8 18z" fill="#dbe6f2"/></g>
<rect width="1280" height="720" fill="url(#lamp)"/><rect width="1280" height="720" fill="url(#dark)"/>
</svg>`
}
