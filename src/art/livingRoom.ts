export function livingRoomSvg(width: number, height: number): string {
  const louvres = Array.from({ length: 10 }, (_, i) => `<path d="M92 ${118 + i * 21}h206" stroke="#d6ecff" stroke-width="3" opacity=".4"/>`).join('')
  const panels = Array.from({ length: 11 }, (_, i) => `<rect x="${i * 120 + 8}" y="470" width="104" height="104" fill="none" stroke="#14262f" stroke-width="4"/>`).join('')
  const boards = Array.from({ length: 15 }, (_, i) => `M${640 + (i - 7) * 80} 590L${640 + (i - 7) * 160} 720`).join('')
  const pattern = Array.from({ length: 44 }, (_, i) => {
    const x = (i % 11) * 122 + (Math.floor(i / 11) % 2) * 61
    const y = Math.floor(i / 11) * 116 + 50
    return `<path d="M${x} ${y - 16}l14 16-14 16-14-16z" fill="#7fb6c9" opacity=".07"/>`
  }).join('')
  const cushion = (x: number, colour: string) =>
    `<path d="M${x} 418q36-12 72 0 8 36 0 72-36 10-72 0-8-36 0-72z" fill="${colour}"/><path d="M${x + 12} 454h48M${x + 36} 430v48" stroke="#dcebf7" stroke-width="4" opacity=".45"/>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 720">
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#16303d"/><stop offset="1" stop-color="#2b5061"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#31577c"/><stop offset=".6" stop-color="#86b4da"/><stop offset="1" stop-color="#5785ac"/></linearGradient>
<linearGradient id="curtain"><stop stop-color="#1e3a63"/><stop offset=".3" stop-color="#3d66a0"/><stop offset=".55" stop-color="#1f3c66"/><stop offset=".8" stop-color="#3d66a0"/><stop offset="1" stop-color="#182f52"/></linearGradient>
<linearGradient id="sofa" x2="0" y2="1"><stop stop-color="#4c7391"/><stop offset="1" stop-color="#223d53"/></linearGradient>
<linearGradient id="wood" x2="0" y2="1"><stop stop-color="#46606f"/><stop offset="1" stop-color="#1d2f3a"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#14222c"/><stop offset="1" stop-color="#2c4351"/></linearGradient>
<linearGradient id="table" x2="0" y2="1"><stop stop-color="#33505f"/><stop offset="1" stop-color="#6d8d9e"/></linearGradient>
<radialGradient id="lamp" cx=".676" cy=".33" r=".44"><stop stop-color="#d2e9ff" stop-opacity=".5"/><stop offset=".5" stop-color="#8fc3f2" stop-opacity=".14"/><stop offset="1" stop-color="#8fc3f2" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".52" cy=".5" r=".74"><stop offset=".48" stop-color="#03080d" stop-opacity="0"/><stop offset="1" stop-color="#03080d" stop-opacity=".82"/></radialGradient>
</defs>
<rect width="1280" height="592" fill="url(#wall)"/>${pattern}<rect y="456" width="1280" height="136" fill="#1c343f"/><path d="M0 456h1280" stroke="#4e7788" stroke-width="7"/>${panels}
<rect y="590" width="1280" height="130" fill="url(#floor)"/><path d="${boards}" stroke="#0c161d" stroke-width="3" fill="none" opacity=".7"/>

<rect x="72" y="86" width="246" height="262" fill="#0d1a24"/><rect x="86" y="100" width="218" height="234" fill="url(#haze)"/><circle cx="244" cy="150" r="27" fill="#f0f8ff" opacity=".5"/>${louvres}<path d="M140 100v234M195 100v234M250 100v234M86 216h218" stroke="#0d1a24" stroke-width="6"/><rect x="62" y="344" width="266" height="13" fill="#5c7f90"/>
<path d="M24 62h66c10 100-4 230-26 372H22c10-130 10-250 2-372zM304 62h68c-6 122-6 242 4 372h-44c-26-150-34-270-28-372z" fill="url(#curtain)"/><path d="M10 60h376" stroke="#9db9cc" stroke-width="9" stroke-linecap="round"/>

<g><rect x="506" y="50" width="176" height="224" fill="#8fa9ba"/><rect x="518" y="62" width="152" height="200" fill="#22394a"/><path d="M526 262q8-78 68-78t68 78z" fill="#d8e4ee"/><path d="M582 186h24l6 76h-36z" fill="#40647c"/><ellipse cx="594" cy="140" rx="31" ry="38" fill="#6b4128"/><path d="M561 128q4-46 33-46t33 46q-32-14-66 0z" fill="#b8c9d6"/><path d="M578 140h9M601 140h9M584 160q10 6 20 0" stroke="#24130b" stroke-width="4" fill="none"/><rect x="560" y="268" width="68" height="15" fill="#c3d3de"/><path d="M568 276h52" stroke="#40647c" stroke-width="3"/></g>

<rect x="730" y="204" width="226" height="13" fill="#54727f"/><rect x="730" y="217" width="226" height="8" fill="#000" opacity=".3"/><path d="M752 225v26M934 225v26" stroke="#3a5563" stroke-width="8"/>
<g><rect x="998" y="96" width="196" height="126" rx="6" fill="#0a1218"/><rect x="1008" y="106" width="176" height="106" fill="#152a38"/><path d="M1016 200l70-86h34l-70 86z" fill="#fff" opacity=".06"/><path d="M1090 222h12v18h-12z" fill="#0a1218"/><circle cx="1180" cy="217" r="2.5" fill="#d8364f"/></g>

<path d="M388 398q0-34 34-34h342q34 0 34 34v116H388z" fill="url(#sofa)"/><path d="M364 440q0-22 24-22t24 22v134h-48zM774 440q0-22 24-22t24 22v134h-48z" fill="#3a5d78"/><path d="M412 488h362v52H412z" fill="#5c86a5"/><path d="M412 540h362v36H412z" fill="#2a475e"/><path d="M593 370v170" stroke="#1d3547" stroke-width="4"/><path d="M380 574h20v18h-20zM786 574h20v18h-20z" fill="#0f1a22"/>${cushion(620, '#a34a5e')}${cushion(530, '#3f7f8c')}
<path d="M392 372q40-22 86 0l12 92q-10 44-24 60-34 8-62-2-22-70-12-150z" fill="#59646e"/><path d="M430 366l12 156M400 420q26 8 34 0M454 372q14 40 8 90" stroke="#39434c" stroke-width="4" fill="none"/>

<g><path d="M860 590V300" stroke="#8fa9ba" stroke-width="8"/><path d="M822 594h76" stroke="#8fa9ba" stroke-width="13" stroke-linecap="round"/><path d="M816 300l22-64h48l22 64z" fill="#dcecfb"/><path d="M816 300h92" stroke="#fff" stroke-width="5"/></g>

<path d="M52 470q0-52 54-52h136q54 0 54 52v70H52z" fill="url(#sofa)"/><path d="M34 512q0-24 28-24t28 24v118H34zM258 512q0-24 28-24t28 24v118h-56z" fill="#3a5d78"/><path d="M90 540h168v50H90z" fill="#5c86a5"/><path d="M90 590h168v42H90z" fill="#2a475e"/><path d="M46 630h22v20H46zM278 630h22v20h-22z" fill="#0f1a22"/>

<path d="M936 444h320l10 16H926z" fill="#7896a6"/><path d="M936 460h320v44H936z" fill="url(#wood)"/><path d="M944 504h24v98h-24zM1226 504h24v98h-24z" fill="#33505f"/><path d="M1040 470h110v24h-110z" fill="none" stroke="#0f1b23" stroke-width="4"/><circle cx="1095" cy="482" r="5" fill="#b9cfdb"/>
<g><path d="M1068 340h104l8 26h-120z" fill="#eaf3fa"/><path d="M1078 312h84v34h-84z" fill="#d3e2ed" transform="skewX(-3) translate(18 0)"/><path d="M1050 366h140q8 0 8 8v62h-156v-62q0-8 8-8z" fill="#8ba5b6"/><path d="M1060 398h120v14h-120z" fill="#152631"/><path d="M1070 408h100l10 34h-120z" fill="#eaf3fa"/><path d="M1080 416v22" stroke="#52636f" stroke-width="3"/><path d="M1090 420h60M1090 428h66" stroke="#8ba5b6" stroke-width="3"/><circle cx="1180" cy="380" r="5" fill="#69d3a4"/><circle cx="1164" cy="380" r="5" fill="#d8364f"/></g>
<g><path d="M1044 520q0-14 46-14t46 14v20h-92z" fill="#4c7391"/><path d="M1086 540h8v44h-8zM1056 590l34-14 34 14" stroke="#8fa9ba" stroke-width="7" fill="none"/></g>

<ellipse cx="620" cy="692" rx="380" ry="36" fill="#1d3c56"/><ellipse cx="620" cy="692" rx="346" ry="28" fill="none" stroke="#9cc3dd" stroke-width="4" stroke-dasharray="6 10"/>
<path d="M408 622h452l30 40H380z" fill="url(#table)"/><path d="M380 662h510v14H380z" fill="#7f9fb0"/><path d="M402 676h20v36h-20zM848 676h20v36h-20z" fill="#33505f"/>
<rect width="1280" height="720" fill="url(#lamp)"/><rect width="1280" height="720" fill="url(#dark)"/>
</svg>`
}
