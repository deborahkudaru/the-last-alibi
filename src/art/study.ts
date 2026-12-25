import type { RoomLayers } from '../levels/types'

/** Small repeatable random generator, so the clutter looks the same every time. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const COLOURS = ['#3f415a', '#314b64', '#677f9f', '#304567', '#374060', '#52627f', '#32465e', '#6683aa', '#282c3f']

/** A row of books standing on a shelf, leaving out the given gaps. */
function books(random: () => number, x: number, right: number, floor: number, gaps: [number, number][] = []) {
  let out = ''
  while (x < right - 10) {
    const w = 9 + random() * 14
    const h = 50 + random() * 30
    const colour = COLOURS[Math.floor(random() * COLOURS.length)]
    if (x + w <= right && !gaps.some(([a, b]) => x + w > a && x < b)) {
      const lean = random() < 0.12 ? -7 : 0
      out += `<g transform="rotate(${lean} ${x} ${floor})"><rect x="${x}" y="${floor - h}" width="${w}" height="${h}" fill="${colour}"/><rect x="${x}" y="${floor - h}" width="2.5" height="${h}" fill="#beffff" opacity=".13"/><path d="M${x} ${floor - h + 10}h${w}M${x} ${floor - 14}h${w}" stroke="#8fb6e6" stroke-width="1.6" opacity=".7"/></g>`
    }
    x += w + 1
  }
  return out
}

/** The study in layers, from the night outside to what stands nearest, so light and shadow can fall between them. */
function draw() {
  const random = seeded(77)
  const shelf = (y: number) => `<rect x="872" y="${y}" width="376" height="11" fill="#3e4960"/><rect x="872" y="${y + 11}" width="376" height="8" fill="#000005" opacity=".35"/>`
  const louvres = Array.from({ length: 11 }, (_, i) => `<path d="M436 ${98 + i * 22}h248" stroke="#acddff" stroke-width="3" opacity=".45"/><path d="M436 ${104 + i * 22}h248" stroke="#323748" stroke-width="2" opacity=".5"/>`).join('')
  const bars = [478, 519, 560, 601, 642].map((x) => `<path d="M${x} 90v244" stroke="#191d29" stroke-width="5"/>`).join('')
  const damask = Array.from({ length: 70 }, (_, i) => {
    const x = (i % 14) * 96 + (Math.floor(i / 14) % 2) * 48
    const y = Math.floor(i / 14) * 92 + 40
    return `<path d="M${x} ${y - 20}q14 20 0 40q-14-20 0-40M${x - 15} ${y}q15-9 30 0q-15 9-30 0" fill="#4f7197" opacity=".16"/>`
  }).join('')
  const boards = Array.from({ length: 15 }, (_, i) => `<path d="M${640 + (i - 7) * 74} 562L${640 + (i - 7) * 150} 720" stroke="#141621" stroke-width="3" opacity=".6"/>`).join('')
  const papers = Array.from({ length: 7 }, () => {
    const x = 300 + random() * 130
    const y = 446 + random() * 28
    return `<rect x="${x}" y="${y}" width="52" height="24" fill="#a4b9d3" transform="rotate(${random() * 50 - 25} ${x + 26} ${y + 12})" opacity=".85"/>`
  }).join('')

  const defs = `<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1d2b3c"/><stop offset="1" stop-color="#2f435b"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#4c566e"/><stop offset=".6" stop-color="#7f96bc"/><stop offset="1" stop-color="#647291"/></linearGradient>
<linearGradient id="wood" x2="0" y2="1"><stop stop-color="#46536c"/><stop offset="1" stop-color="#242938"/></linearGradient>
<linearGradient id="top" x2="0" y2="1"><stop stop-color="#343d50"/><stop offset="1" stop-color="#546380"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#212735"/><stop offset="1" stop-color="#363f53"/></linearGradient>
<linearGradient id="curtain"><stop stop-color="#232333"/><stop offset=".3" stop-color="#43445e"/><stop offset=".55" stop-color="#282739"/><stop offset=".8" stop-color="#43445e"/><stop offset="1" stop-color="#1e1d2c"/></linearGradient>
<linearGradient id="metal"><stop stop-color="#394f6c"/><stop offset=".5" stop-color="#54759e"/><stop offset="1" stop-color="#2c3d55"/></linearGradient>
<radialGradient id="lamp" cx=".27" cy=".55" r=".5"><stop stop-color="#a2cbff" stop-opacity=".62"/><stop offset=".5" stop-color="#93acd5" stop-opacity=".18"/><stop offset="1" stop-color="#93acd5" stop-opacity="0"/></radialGradient>
<radialGradient id="spill" cx=".44" cy=".3" r=".42"><stop stop-color="#98b7e6" stop-opacity=".4"/><stop offset="1" stop-color="#98b7e6" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".48" cy=".52" r=".72"><stop offset=".5" stop-color="#06070d" stop-opacity="0"/><stop offset="1" stop-color="#06070d" stop-opacity=".82"/></radialGradient>
</defs>`
  const outside = `<rect x="380" y="50" width="360" height="330" fill="url(#haze)"/><circle cx="610" cy="150" r="60" fill="#aadaff" opacity=".18"/><circle cx="610" cy="150" r="34" fill="#cfe9ff" opacity=".75"/>
<path d="M380 300q70-34 150-16t210-20v116H380z" fill="#46546f"/><path d="M380 322h360v58H380z" fill="#333e55"/>
<g fill="#2c364b"><path d="M488 330q-6-70 4-128l7 1q-7 60 2 127z"/><path d="M494 204q-44-30-66 4 30-14 66-4zM494 204q-30-52-64-36 40 4 64 36zM496 204q4-50 40-52-26 20-40 52zM496 204q44-24 62 12-28-18-62-12zM495 205q34 6 36 42-14-28-36-42zM495 205q-36 6-40 38 16-26 40-38z"/></g>`
  const wall = `<path fill-rule="evenodd" d="M0 0h1280v565H0zM434 90v244h252V90z" fill="url(#wall)"/>${damask}
<rect y="420" width="1280" height="145" fill="#272d3e"/><path d="M0 420h1280" stroke="#52627f" stroke-width="7"/>
${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 102 + 10}" y="440" width="82" height="106" fill="none" stroke="#171b26" stroke-width="4"/>`).join('')}
<rect y="560" width="1280" height="160" fill="url(#floor)"/>${boards}
<path fill-rule="evenodd" d="M420 76h280v272H420zM434 90v244h252V90z" fill="#202533"/>
${louvres}${bars}<path d="M434 212h252" stroke="#191d29" stroke-width="6"/>
<ellipse cx="560" cy="700" rx="420" ry="46" fill="#2d2d41"/><ellipse cx="560" cy="700" rx="384" ry="36" fill="none" stroke="#7e9ec2" stroke-width="5" stroke-dasharray="18 10"/><ellipse cx="560" cy="702" rx="330" ry="26" fill="#3c4059"/>`
  const middle = `<path d="M372 58h70c8 90-6 200-30 330h-46c14-110 12-220 6-330zM678 58h72c-6 110-8 220 8 330h-48c-26-130-40-240-32-330z" fill="url(#curtain)"/>
<path d="M352 56h416" stroke="#728eb2" stroke-width="9" stroke-linecap="round"/><circle cx="350" cy="56" r="9" fill="#8fb6e6"/><circle cx="770" cy="56" r="9" fill="#8fb6e6"/>

<g><rect x="44" y="96" width="112" height="86" fill="#6a84a5"/><rect x="54" y="106" width="92" height="66" fill="#86acde"/><path d="M54 172v-20l24-22 20 16 22-26 26 28v24z" fill="#3d4d66"/><circle cx="124" cy="122" r="8" fill="#a9deff"/></g>
<g><rect x="176" y="70" width="78" height="100" fill="#191d29"/><rect x="184" y="78" width="62" height="84" fill="#98c8ff"/><circle cx="205" cy="112" r="11" fill="#6b4128"/><path d="M190 150q15-32 30 0z" fill="#304567"/><circle cx="228" cy="118" r="9" fill="#8a5a3a"/><path d="M215 150q13-28 26 0z" fill="#3f415a"/></g>
<circle cx="312" cy="128" r="35" fill="#2d3446"/><circle cx="312" cy="128" r="28" fill="#a4d9ff"/><path d="M312 128l-15-2M312 128l19-11" stroke="#191d29" stroke-width="4"/><circle cx="312" cy="128" r="3.5" fill="#50516f"/>
<rect x="58" y="206" width="74" height="60" fill="#a3d9ff"/><rect x="58" y="206" width="74" height="17" fill="#50516f"/><path d="M66 232h58M66 242h58M66 252h40" stroke="#495e7d" stroke-width="3" stroke-dasharray="6 5"/>

<rect x="36" y="330" width="176" height="272" fill="url(#metal)"/>
${[338, 426, 514].map((y) => `<rect x="46" y="${y}" width="156" height="78" fill="none" stroke="#212e41" stroke-width="4"/><rect x="104" y="${y + 40}" width="40" height="9" fill="#7f9bbd"/><rect x="100" y="${y + 14}" width="48" height="15" fill="#8ea8c8"/>`).join('')}
<g><rect x="50" y="276" width="92" height="54" rx="6" fill="#303448"/><circle cx="74" cy="304" r="17" fill="#181b28"/><circle cx="74" cy="304" r="10" fill="#2d374c"/><rect x="99" y="288" width="34" height="12" fill="#a0d0ff"/><circle cx="106" cy="315" r="5" fill="#8fb6e6"/><circle cx="124" cy="315" r="5" fill="#8fb6e6"/><path d="M134 276l30-60" stroke="#75a0d6" stroke-width="3"/></g>

<rect x="860" y="60" width="400" height="532" fill="#1c202d"/><rect x="872" y="72" width="376" height="508" fill="#10131c"/>
${books(random, 878, 1240, 164)}${shelf(164)}
${books(random, 878, 1240, 262, [[1160, 1236]])}${shelf(262)}
<rect x="872" y="352" width="376" height="10" fill="#7d9fcd"/>
${books(random, 942, 1240, 362, [[994, 1126]])}
<path d="M1024 354h72l10 8h-92z" fill="#364055"/>${shelf(362)}<rect x="1036" y="363" width="48" height="9" fill="#6e8bb1"/>
${books(random, 878, 1240, 466, [[1152, 1232]])}${shelf(466)}
${books(random, 878, 1080, 570)}<rect x="1096" y="500" width="130" height="70" fill="#596f8e"/><path d="M1096 522h130M1160 500v70" stroke="#38455a" stroke-width="4"/>${shelf(570)}
<rect x="852" y="50" width="416" height="16" fill="#46536c"/><rect x="1040" y="24" width="120" height="13" fill="#304567"/><rect x="1048" y="37" width="104" height="13" fill="#3f415a"/>

<g stroke="#6d96c9" fill="none"><path d="M806 342v240" stroke-width="9"/><path d="M764 594h84" stroke-width="13" stroke-linecap="round"/><circle cx="806" cy="288" r="58" stroke-width="5" fill="#17202f88"/>${Array.from({ length: 12 }, (_, i) => `<path d="M806 288L${806 + 57 * Math.cos((i * Math.PI) / 6)} ${288 + 57 * Math.sin((i * Math.PI) / 6)}" stroke-width="2"/>`).join('')}<path d="M806 288q-40-30-12-48 20 14 12 48 46-14 50 14-18 20-50-14-10 46-38 36-10-24 38-36" fill="#4c7099" stroke="none"/></g><circle cx="806" cy="288" r="11" fill="#92c6ff"/>

<path d="M470 442V300q0-62 90-62t90 62v142z" fill="#1f2130"/><path d="M488 442V306q0-46 72-46t72 46v136z" fill="#2f3447"/><g fill="#161823"><circle cx="522" cy="310" r="4"/><circle cx="560" cy="300" r="4"/><circle cx="598" cy="310" r="4"/></g>
<g>
<path d="M440 462c4-64 54-98 120-98s122 36 126 98z" fill="#293d52"/><path d="M480 402q36-32 80-32t82 32" stroke="#3f5d7b" stroke-width="5" fill="none"/>
<path d="M452 462q26-44 92-32l30 32zM676 462q-20-42-84-34l-34 34z" fill="#334b64"/>
<ellipse cx="556" cy="412" rx="35" ry="42" fill="#6b4128"/><path d="M526 432q30 30 62-4l-6 24q-24 14-50 0z" fill="#5a3420"/>
<path d="M534 415q7 5 14 1M566 412q7 5 14 0" stroke="#28150c" stroke-width="4" fill="none"/><path d="M552 418q-3 12 5 13" stroke="#4a2a18" stroke-width="4" fill="none"/><path d="M546 440h20" stroke="#3a1c12" stroke-width="4"/>
<path d="M514 396C506 334 598 320 606 380l-2 10z" fill="#3f415a"/><path d="M512 390l96-18 2 17-95 19z" fill="#565d7f"/><path d="M532 356l6 30M556 344l4 36M582 346v30" stroke="#2d2d40" stroke-width="4"/><circle cx="550" cy="334" r="11" fill="#86acde"/>
<path d="M470 466q30-20 58 0zM650 466q-20-18-52 0z" fill="#6b4128"/>
</g>`
  const near = `<path d="M286 440h552l42 66H242z" fill="url(#top)"/>${papers}
<path d="M242 506h638v20H242z" fill="#627596"/><path d="M258 526h606v116H258z" fill="url(#wood)"/>
<rect x="282" y="542" width="150" height="40" fill="none" stroke="#171924" stroke-width="4"/><rect x="282" y="592" width="150" height="40" fill="none" stroke="#171924" stroke-width="4"/><rect x="690" y="542" width="150" height="90" fill="none" stroke="#171924" stroke-width="4"/><rect x="456" y="542" width="210" height="100" fill="#181b26"/>
<g fill="#8fb6e6"><circle cx="357" cy="562" r="6"/><circle cx="357" cy="612" r="6"/><circle cx="708" cy="588" r="6"/></g>
<path d="M470 462q30-14 60 2l-4 12q-28 6-52 0zM652 462q-26-14-52 2l4 12q24 6 46 0z" fill="#6b4128"/>

<g><ellipse cx="320" cy="472" rx="32" ry="9" fill="#596e89"/><path d="M320 470V398" stroke="#7e9ec2" stroke-width="7"/><path d="M284 402l16-46h40l16 46z" fill="#3e6583"/><path d="M284 402h72v6h-72z" fill="#afe4ff"/></g>
<g><rect x="744" y="428" width="88" height="14" fill="#304567"/><rect x="750" y="414" width="78" height="14" fill="#677f9f"/><rect x="742" y="442" width="94" height="15" fill="#282c3f"/></g>
<g><path d="M772 466h32v28h-32z" fill="#9cd0ff"/><path d="M804 472q14 6 0 15" stroke="#9cd0ff" stroke-width="5" fill="none"/><ellipse cx="788" cy="467" rx="16" ry="5" fill="#2a3041"/></g>
<rect x="556" y="480" width="38" height="18" rx="4" fill="#111825"/><rect x="560" y="483" width="30" height="12" fill="#374f6f"/>
<g><path d="M876 604h84l-11 88h-62z" fill="#435d7e"/><path d="M880 604h76l-4 14h-68z" fill="#1f2b3d"/><circle cx="938" cy="603" r="14" fill="#9bcdff"/><circle cx="892" cy="606" r="11" fill="#8bb8f1"/><path d="M896 624l6 62M918 624v64M940 624l-6 62" stroke="#2d3f57" stroke-width="4"/></g>
<g><path d="M40 628h172v84H40z" fill="#657da1"/><path d="M40 628l-22-24h54l20 24zM212 628l24-22h-56l-20 22z" fill="#7b99c5"/><path d="M52 628h148v24H52z" fill="#222837"/><path d="M84 680h80" stroke="#414f67" stroke-width="5"/></g>
<g><path d="M1180 640h64l-8 74h-48z" fill="#4c546f"/><path d="M1212 642q-50-50-30-102 22 40 30 102 2-80 34-120 12 60-34 120 30-46 58-46-8 38-58 46" fill="#3d5d76"/></g>`
  return { defs, outside, wall, middle, near }
}

const wrap = (width: number, height: number, content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 720">${content}</svg>`

export function studyLayers(width: number, height: number): RoomLayers {
  const { defs, outside, wall, middle, near } = draw()
  const layer = (content: string) => wrap(width, height, `${defs}\n${content}`)
  return { outside: layer(outside), wall: layer(wall), middle: layer(middle), near: layer(near) }
}

/** The whole room in one picture, with its light painted in. */
export function studySvg(width: number, height: number): string {
  const { defs, outside, wall, middle, near } = draw()
  return wrap(width, height, `${defs}\n${outside}\n${wall}\n${middle}\n${near}
<rect width="1280" height="720" fill="url(#spill)"/><rect width="1280" height="720" fill="url(#lamp)"/><rect width="1280" height="720" fill="url(#dark)"/>`)
}
