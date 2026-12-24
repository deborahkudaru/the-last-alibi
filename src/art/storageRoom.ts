export function storageRoomSvg(width: number, height: number): string {
  const bricks = Array.from({ length: 11 }, (_, r) => {
    const y = 40 + r * 48
    const joints = Array.from({ length: 12 }, (_, c) => `M${c * 116 + (r % 2) * 58} ${y}v48`).join('')
    return `M0 ${y}h1280${joints}`
  }).join('')
  const floor = Array.from({ length: 13 }, (_, i) => `M${640 + (i - 6) * 104} 568L${640 + (i - 6) * 210} 720`).join('')
  const shelf = (y: number) => `<path d="M48 ${y}h412v14H48z" fill="#6d8798"/><path d="M48 ${y + 14}h412v7H48z" fill="#0c151d"/>`
  const sack = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0q-16-70 8-128 52 16 104 0 24 58 8 128-60 14-120 0z" fill="#8c9aa3"/><path d="M-52-128q-6-22 10-30 42 14 84 0 16 8 10 30-52 16-104 0z" fill="#a9b6bd"/><path d="M-46-128q46 14 92 0" stroke="#4d5a63" stroke-width="5" fill="none"/><path d="M-32-86h64v44h-64z" fill="none" stroke="#3b6184" stroke-width="5"/><path d="M-20-64h40" stroke="#3b6184" stroke-width="6"/></g>`
  const drawer = (y: number) =>
    `<rect x="532" y="${y}" width="118" height="84" fill="#5b7486" stroke="#22323e" stroke-width="4"/><path d="M572 ${y + 50}h38v10h-38z" fill="#c4d3dd"/><path d="M566 ${y + 16}h50v18h-50z" fill="#dbe6ee"/>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 720">
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1a242e"/><stop offset="1" stop-color="#33444f"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#151d24"/><stop offset="1" stop-color="#313f49"/></linearGradient>
<linearGradient id="bench" x2="0" y2="1"><stop stop-color="#58707f"/><stop offset="1" stop-color="#22313c"/></linearGradient>
<linearGradient id="door"><stop stop-color="#2a4152"/><stop offset="1" stop-color="#46657a"/></linearGradient>
<radialGradient id="lamp" cx=".5" cy=".18" r=".52"><stop stop-color="#def0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#8fc3f2" stop-opacity=".15"/><stop offset="1" stop-color="#8fc3f2" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".5" cy=".46" r=".72"><stop offset=".46" stop-color="#03080d" stop-opacity="0"/><stop offset="1" stop-color="#03080d" stop-opacity=".86"/></radialGradient>
</defs>
<rect width="1280" height="570" fill="url(#wall)"/><path d="${bricks}" stroke="#0f171e" stroke-width="4" opacity=".6" fill="none"/>
<path d="M660 40l30 70-22 60 34 52" stroke="#0a1117" stroke-width="5" fill="none"/>
<rect y="568" width="1280" height="152" fill="url(#floor)"/><path d="${floor}M0 620h1280M0 676h1280" stroke="#0d141a" stroke-width="3" fill="none" opacity=".6"/>

<path d="M640 0v84" stroke="#0a1117" stroke-width="6"/><path d="M622 82h36v18h-36z" fill="#2b3a45"/><circle cx="640" cy="122" r="22" fill="#eaf5ff"/>

<path d="M48 90h14v494H48zM446 90h14v494h-14z" fill="#4a6170"/><rect x="62" y="96" width="384" height="474" fill="#0b131a" opacity=".5"/>${shelf(190)}${shelf(330)}${shelf(470)}
<path d="M78 512h104v72H78z" fill="#7b8d98"/><path d="M78 512l12-16h104l-12 16zM182 512l12-16v72l-12 16z" fill="#95a7b2"/><path d="M118 512h20v72h-20z" fill="#b9c8d2"/>
<path d="M206 530h150v54H206z" fill="#536a79"/><path d="M200 520h162v14H200z" fill="#6f8898"/><path d="M270 540h24v14h-24z" fill="#b9c8d2"/>

<rect x="522" y="250" width="138" height="324" fill="#46606f"/>${drawer(262)}${drawer(354)}${drawer(446)}<path d="M522 250h138" stroke="#9fb4c1" stroke-width="5"/>

<path d="M740 432h460v18H740z" fill="#8199a7"/><path d="M740 450h460v28H740z" fill="url(#bench)"/><path d="M752 478h26v112h-26zM1162 478h26v112h-26z" fill="#4a6170"/><path d="M778 560h384v12H778z" fill="#3a4e5b"/>
<path d="M812 490h96v70h-96zM930 506h120v54H930z" fill="#5d7381"/><path d="M812 516h96M930 530h120" stroke="#2a3a45" stroke-width="4"/>
<path d="M880 188h180v148H880z" fill="#6c5a4c"/><path d="M880 188h180v148H880z" fill="none" stroke="#94a7b3" stroke-width="8"/><path d="M898 206h30v36h-30zM1024 282h22v36h-22z" fill="#c9d6df"/><path d="M1024 206h22v24h-22z" fill="#8fb0c8"/>
<path d="M1098 190h64" stroke="#7d929f" stroke-width="7"/>

<path d="M1212 170h68v404h-68z" fill="url(#door)"/><path d="M1212 170h8v404h-8z" fill="#7f99a8"/><circle cx="1234" cy="384" r="8" fill="#d5e2eb"/><path d="M1230 392h8v16h-8z" fill="#0a1117"/>
${sack(590, 690, 0.9)}${sack(890, 700, 0.95)}${sack(1010, 706, 0.85)}
<path d="M40 640q60-40 150-24 90-26 170 14 40 30 20 74H30q-20-40 10-64z" fill="#394e5b"/><path d="M80 646q50 14 90-20M230 624q30 40 90 30M60 690q90-30 170-6" stroke="#22313c" stroke-width="5" fill="none"/>
<rect width="1280" height="720" fill="url(#lamp)"/><rect width="1280" height="720" fill="url(#dark)"/>
</svg>`
}
