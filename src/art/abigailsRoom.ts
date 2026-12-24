export function abigailsRoomSvg(width: number, height: number): string {
  const louvres = Array.from({ length: 9 }, (_, i) => `<path d="M126 ${114 + i * 21}h188" stroke="#d6ecff" stroke-width="3" opacity=".4"/>`).join('')
  const stripes = Array.from({ length: 22 }, (_, i) => `<path d="M${i * 60 + 30} 0v560" stroke="#7fa3c9" stroke-width="2" opacity=".1"/>`).join('')
  const boards = Array.from({ length: 13 }, (_, i) => `M${640 + (i - 6) * 104} 566L${640 + (i - 6) * 206} 720`).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1280 720">
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1c2944"/><stop offset="1" stop-color="#354a6d"/></linearGradient>
<linearGradient id="haze" x2="0" y2="1"><stop stop-color="#31507c"/><stop offset=".6" stop-color="#86aeda"/><stop offset="1" stop-color="#577fac"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop stop-color="#151d2c"/><stop offset="1" stop-color="#2c3c54"/></linearGradient>
<linearGradient id="blanket" x2="0" y2="1"><stop stop-color="#5f86b5"/><stop offset="1" stop-color="#2b466b"/></linearGradient>
<linearGradient id="desk" x2="0" y2="1"><stop stop-color="#5c7189"/><stop offset="1" stop-color="#232f41"/></linearGradient>
<linearGradient id="door"><stop stop-color="#22334d"/><stop offset="1" stop-color="#3f587c"/></linearGradient>
<radialGradient id="lamp" cx=".723" cy=".49" r=".42"><stop stop-color="#def0ff" stop-opacity=".55"/><stop offset=".5" stop-color="#8fc3f2" stop-opacity=".15"/><stop offset="1" stop-color="#8fc3f2" stop-opacity="0"/></radialGradient>
<radialGradient id="dark" cx=".54" cy=".48" r=".74"><stop offset=".46" stop-color="#03080d" stop-opacity="0"/><stop offset="1" stop-color="#03080d" stop-opacity=".84"/></radialGradient>
</defs>
<rect width="1280" height="568" fill="url(#wall)"/>${stripes}<path d="M0 556h1280v14H0z" fill="#5d7697"/>
<rect y="568" width="1280" height="152" fill="url(#floor)"/><path d="${boards}" stroke="#0c121d" stroke-width="3" fill="none" opacity=".7"/>

<rect x="108" y="82" width="224" height="236" fill="#0d1524"/><rect x="120" y="94" width="200" height="212" fill="url(#haze)"/><circle cx="262" cy="142" r="25" fill="#f0f8ff" opacity=".5"/>${louvres}<path d="M170 94v212M220 94v212M270 94v212M120 200h200" stroke="#0d1524" stroke-width="6"/><rect x="98" y="314" width="244" height="12" fill="#6b86a8"/>
<path d="M88 66h50c10 90 0 180-16 268H78c12-90 14-180 10-268zM302 66h52c-6 90-2 180 10 268h-44c-18-88-24-178-18-268z" fill="#43619a"/><path d="M74 64h294" stroke="#a5bdd6" stroke-width="8" stroke-linecap="round"/>

<path d="M386 210h336v13H386z" fill="#6b86a8"/><path d="M386 223h336v7H386z" fill="#000" opacity=".3"/><path d="M412 230v22M696 230v22" stroke="#4a617f" stroke-width="7"/>

<path d="M44 356h22v262H44z" fill="#6b86a8"/><path d="M482 444h20v174h-20z" fill="#6b86a8"/><path d="M44 380h30v120H44z" fill="#8aa3c0"/>
<path d="M66 484h416v84H66z" fill="url(#blanket)"/><path d="M66 474q200-14 416 0v20q-210-12-416 0z" fill="#dbe7f3"/><path d="M66 568h416v14H66z" fill="#1b2a42"/><path d="M200 496v72M300 494v74M400 496v72" stroke="#9fc0e4" stroke-width="5" opacity=".4"/>
<path d="M78 436q54-22 118 0 8 24 0 44-60 10-118 0-8-22 0-44z" fill="#eef5fb"/><path d="M92 446q40-12 90 0" stroke="#b9cbdd" stroke-width="4" fill="none"/>

<path d="M556 430h412v16H556z" fill="#8aa3c0"/><path d="M556 446h412v34H556z" fill="url(#desk)"/><path d="M568 480h22v112h-22zM934 480h22v112h-22z" fill="#4a617f"/><path d="M640 454h96v18h-96zM780 454h96v18h-96z" fill="none" stroke="#1a2536" stroke-width="4"/><circle cx="688" cy="463" r="4" fill="#c3d5e8"/><circle cx="828" cy="463" r="4" fill="#c3d5e8"/>
<path d="M914 430h34l-6-10h-22zM928 420v-34" stroke="#9db4cd" stroke-width="6" fill="#9db4cd"/><path d="M896 386l16-46h30l16 46z" fill="#dcecfb"/><path d="M896 386h62" stroke="#fff" stroke-width="4"/>
<path d="M716 500h92v12h-92z" fill="#7a95b5"/><path d="M724 512h10v92h-10zM790 512h10v92h-10z" fill="#5d7697"/><path d="M716 500v-10h92v10" fill="#93acc8"/>

<path d="M988 484h136v12H988z" fill="#8aa3c0"/><path d="M1000 496h12v100h-12zM1100 496h12v100h-12z" fill="#4a617f"/><path d="M1006 548h100v8h-100z" fill="#4a617f"/>
<path d="M1010 234h100v10h-100z" fill="#6b86a8"/><path d="M1060 244v12" stroke="#a5bdd6" stroke-width="7" stroke-linecap="round"/>

<path d="M1152 144h118v426h-118z" fill="#131d2e"/><path d="M1162 154h98v406h-98z" fill="url(#door)"/><path d="M1176 172h70v150h-70zM1176 346h70v190h-70z" fill="none" stroke="#1a2740" stroke-width="5"/><circle cx="1174" cy="366" r="8" fill="#d5e2eb"/><path d="M1156 562h110v8h-110z" fill="#cfe8ff"/><path d="M1130 570h160l40 60h-240z" fill="#9bd0f5" opacity=".14"/>
<ellipse cx="640" cy="668" rx="300" ry="34" fill="#2a4470"/><ellipse cx="640" cy="668" rx="270" ry="26" fill="none" stroke="#a5bdd6" stroke-width="4" stroke-dasharray="5 9"/>
<rect width="1280" height="720" fill="url(#lamp)"/><rect width="1280" height="720" fill="url(#dark)"/>
</svg>`
}
