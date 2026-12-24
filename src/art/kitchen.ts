export function kitchenSvg(width: number, height: number): string {
  const grid = (x0: number, x1: number, y0: number, y1: number, step: number) => {
    let path = ''
    for (let x = x0; x <= x1; x += step) path += `M${x} ${y0}V${y1}`
    for (let y = y0; y <= y1; y += step) path += `M${x0} ${y}H${x1}`
    return path
  }
  const louvres = Array.from({ length: 9 }, (_, i) => `<path d="M510 ${116 + i * 20}h220" stroke="#d6ecff" stroke-width="3" opacity=".4"/>`).join('')
  const floorLines = Array.from({ length: 17 }, (_, i) => `M${640 + (i - 8) * 84} 590L${640 + (i - 8) * 170} 720`).join('')
  const pot = (x: number, y: number, r: number) =>
    `<path d="M${x} 134v${y - 134 - r}" stroke="#7d95aa" stroke-width="4"/><path d="M${x - r} ${y - r * 0.6}h${r * 2}v${r * 0.9}q-${r} ${r * 0.9} -${r * 2} 0z" fill="url(#steel)"/><path d="M${x - r - 4} ${y - r * 0.6}h${r * 2 + 8}" stroke="#c9d9e6" stroke-width="5"/>`
  const jar = (x: number, floor: number, w: number, h: number, lid: string, body: string) =>
    `<rect x="${x}" y="${floor - h}" width="${w}" height="${h}" rx="4" fill="${body}"/><rect x="${x - 2}" y="${floor - h - 8}" width="${w + 4}" height="11" fill="${lid}"/><rect x="${x + 5}" y="${floor - h + 14}" width="${w - 10}" height="${h * 0.4}" fill="#dce8f2" opacity=".75"/>`
  const print = (x: number, y: number, angle: number) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(1 .62)" fill="#b9cbdb" opacity=".5"><ellipse cy="-14" rx="9" ry="16"/><ellipse cy="15" rx="7" ry="8"/></g>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 720">
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1b2a3b"/><stop offset="1" stop-color="#31485e"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#34577a"/><stop offset=".6" stop-color="#86b2d6"/><stop offset="1" stop-color="#5c86ab"/></linearGradient>
<linearGradient id="steel"><stop stop-color="#53687b"/><stop offset=".45" stop-color="#b4c6d5"/><stop offset="1" stop-color="#43566a"/></linearGradient>
<linearGradient id="fridge"><stop stop-color="#8ba3b8"/><stop offset=".3" stop-color="#c3d3e0"/><stop offset="1" stop-color="#728a9f"/></linearGradient>
<linearGradient id="counter" x2="0" y2="1"><stop stop-color="#a9bdce"/><stop offset="1" stop-color="#6b8398"/></linearGradient>
<linearGradient id="unit" x2="0" y2="1"><stop stop-color="#2c4660"/><stop offset="1" stop-color="#182838"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#1b2937"/><stop offset="1" stop-color="#34495d"/></linearGradient>
<linearGradient id="drum"><stop stop-color="#123a6b"/><stop offset=".4" stop-color="#2f6fb8"/><stop offset="1" stop-color="#0f2f58"/></linearGradient>
<radialGradient id="tube" cx=".49" cy=".05" r=".62"><stop stop-color="#d4ecff" stop-opacity=".5"/><stop offset=".5" stop-color="#8cc4f5" stop-opacity=".14"/><stop offset="1" stop-color="#8cc4f5" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".5" cy=".48" r=".74"><stop offset=".48" stop-color="#03070d" stop-opacity="0"/><stop offset="1" stop-color="#03070d" stop-opacity=".8"/></radialGradient>
</defs>
<rect width="1280" height="592" fill="url(#wall)"/>
<rect x="230" y="300" width="790" height="110" fill="#48637b"/><path d="${grid(230, 1020, 300, 410, 27.5)}" stroke="#24374a" stroke-width="2" fill="none"/>
<path d="M0 60q90 24 40 90t30 120" stroke="#142231" stroke-width="3" fill="none" opacity=".6"/>
<rect y="590" width="1280" height="130" fill="url(#floor)"/><path d="${floorLines}M0 622h1280M0 664h1280" stroke="#131f2b" stroke-width="3" fill="none" opacity=".75"/>

<path d="M500 26h240" stroke="#dff1ff" stroke-width="12" stroke-linecap="round"/><path d="M486 14h268v8H486z" fill="#5d748a"/>

<rect x="488" y="88" width="264" height="214" fill="#0f1b28"/><rect x="502" y="102" width="236" height="186" fill="url(#haze)"/><circle cx="676" cy="148" r="24" fill="#f0f8ff" opacity=".5"/>${louvres}
<path d="M561 102v186M620 102v186M679 102v186M502 196h236" stroke="#0f1b28" stroke-width="6"/><rect x="478" y="296" width="284" height="12" fill="#6b8398"/>
<g><path d="M508 296v-24h22v24z" fill="#8a4c44"/><path d="M519 274q-20-20-10-40 14 14 10 40 2-26 18-34 2 24-18 34" fill="#3f7a68"/></g>

<path d="M262 134h204" stroke="#8fa6ba" stroke-width="8" stroke-linecap="round"/>${pot(290, 196, 26)}${pot(340, 186, 20)}<path d="M384 134v12M444 134v12" stroke="#7d95aa" stroke-width="4"/>

<g fill="#28405a"><rect x="776" y="190" width="240" height="12"/><rect x="776" y="290" width="240" height="12"/></g><g fill="#000" opacity=".3"><rect x="776" y="202" width="240" height="7"/><rect x="776" y="302" width="240" height="7"/></g>
${jar(852, 190, 36, 50, '#a03a48', '#4c6f8f')}${jar(898, 190, 40, 40, '#2f6fb8', '#7c98b0')}${jar(948, 190, 30, 58, '#3f7a68', '#54708a')}${jar(984, 190, 26, 36, '#c3d3e0', '#8a4c44')}
${jar(842, 290, 34, 44, '#3f7a68', '#7c98b0')}${jar(936, 290, 26, 34, '#a03a48', '#54708a')}

<rect x="40" y="152" width="184" height="452" rx="10" fill="url(#fridge)"/><path d="M40 300h184" stroke="#4d6275" stroke-width="5"/><path d="M204 210v66M204 322v90" stroke="#4d6275" stroke-width="8" stroke-linecap="round"/><rect x="40" y="598" width="184" height="12" fill="#1a2937"/>
<g><rect x="66" y="180" width="62" height="78" fill="#e8f1f9" transform="rotate(-4 97 219)"/><path d="M76 200l40-3M77 212l40-3M78 224l28-2" stroke="#4d6275" stroke-width="3"/><circle cx="97" cy="182" r="6" fill="#c0334a"/><rect x="140" y="196" width="40" height="34" fill="#4c7fae" transform="rotate(6 160 213)"/><circle cx="160" cy="196" r="5" fill="#3f7a68"/><circle cx="90" cy="340" r="8" fill="#c9a94c"/><circle cx="116" cy="352" r="8" fill="#3f7a68"/></g>

<path d="M244 398h770l12 30H232z" fill="url(#counter)"/><path d="M232 428h794v10H232z" fill="#4d6478"/><path d="M244 438h770v154H244z" fill="url(#unit)"/>
<rect x="272" y="446" width="156" height="142" fill="#070e17"/><path d="M272 446l-26 14v140l26-12z" fill="#35536f"/>
${[448, 592, 736, 880].map((x) => `<rect x="${x}" y="452" width="122" height="128" fill="none" stroke="#0f1c2a" stroke-width="5"/><circle cx="${x + 106}" cy="512" r="6" fill="#b4c6d5"/>`).join('')}
<path d="M546 404h146l8 16H538z" fill="#33485b"/><path d="M620 398v-52q0-24 26-22 16 2 14 22" stroke="#b4c6d5" stroke-width="9" fill="none"/><path d="M606 398h28" stroke="#b4c6d5" stroke-width="9"/>
<g><rect x="262" y="368" width="176" height="34" fill="#1a2632"/><rect x="262" y="368" width="176" height="7" fill="#5d748a"/><circle cx="300" cy="390" r="7" fill="#b4c6d5"/><circle cx="400" cy="390" r="7" fill="#b4c6d5"/><path d="M272 366h62M368 366h62" stroke="#0a121b" stroke-width="9"/><path d="M266 318h74v44h-74z" fill="url(#steel)"/><path d="M258 318h90" stroke="#c9d9e6" stroke-width="7"/><path d="M290 306h26v12h-26z" fill="#33485b"/><path d="M350 402v44" stroke="#c97a3a" stroke-width="7"/></g>

<rect x="1048" y="84" width="204" height="524" fill="#0d1824"/><path d="M1062 98h176v506h-176z" fill="url(#haze)"/>
<path d="M1062 98l150 16v480l-150 10z" fill="#3f6788"/><path d="M1084 128l106 10v164l-106-4zM1084 336l106 2v216l-106 8z" fill="none" stroke="#1f3a52" stroke-width="7"/><circle cx="1194" cy="340" r="9" fill="#c9d9e6"/><path d="M1180 210h32" stroke="#93a9bb" stroke-width="11"/>
<path d="M1040 606h222l18 22H1024z" fill="#223446"/><g fill="#a9c3d9" opacity=".22"><ellipse cx="1150" cy="640" rx="130" ry="24"/><ellipse cx="1110" cy="668" rx="90" ry="16"/></g>
${print(1168, 634, 206)}${print(1132, 642, 200)}${print(1138, 664, 212)}${print(1096, 672, 204)}${print(1100, 696, 214)}

<g><path d="M456 566h118q8 70-4 140H460q-12-70-4-140z" fill="url(#drum)"/><ellipse cx="515" cy="566" rx="60" ry="14" fill="#3f86d1"/><ellipse cx="515" cy="566" rx="46" ry="9" fill="#0b2038"/><path d="M453 610h124M453 656h124" stroke="#0c2747" stroke-width="5"/></g>
<g><path d="M610 610h62l10 14v82h-72z" fill="#b59b3a"/><path d="M622 596h36v16h-36z" fill="none" stroke="#b59b3a" stroke-width="8"/><path d="M620 636l50 54M670 636l-50 54" stroke="#7f6c22" stroke-width="5"/></g>
<g><path d="M716 582q60-26 120 0l12 122q-72 14-144 0z" fill="#c3d0db"/><path d="M716 582q60 20 120 0-8-26-32-24-10-12-28 0-34-4-60 24z" fill="#9fb2c2"/><path d="M736 622h82v46h-82z" fill="#2f6fb8"/><text x="777" y="643" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="19" fill="#e8f1f9">RICE</text><text x="777" y="661" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#e8f1f9">50 kg</text><path d="M716 590q8 60-4 108" stroke="#8499ab" stroke-width="4" fill="none"/></g>
<rect width="1280" height="720" fill="url(#tube)"/><rect width="1280" height="720" fill="url(#dark)"/>
</svg>`
}
