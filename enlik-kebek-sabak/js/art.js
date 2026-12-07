/* Ортақ көркем элементтер: кейіпкерлер, киіз үй, жүрек, ою-өрнек.
   Сайт (index.html), бейне сахналары (tools/video/scene.html) және жұмыс парақтары қолданады. */
(function(){
"use strict";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const $=id=>document.getElementById(id);
const setT=(id,tr)=>{const e=$(id);if(e)e.setAttribute("transform",tr)};
const setO=(id,o)=>{const e=$(id);if(e)e.setAttribute("opacity",clamp(o).toFixed(3))};
/* ---------- ортақ градиенттер ---------- */
const DEFS = `
<defs>
 <radialGradient id="gSkin" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ffe3c6"/><stop offset=".6" stop-color="#f4c39a"/><stop offset="1" stop-color="#d9946a"/></radialGradient>
 <radialGradient id="gSkinOld" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#f7d8b8"/><stop offset=".6" stop-color="#e2ae86"/><stop offset="1" stop-color="#c48560"/></radialGradient>
 <linearGradient id="gRed" x1="0" x2="1"><stop offset="0" stop-color="#8e1b2a"/><stop offset=".45" stop-color="#d83a4a"/><stop offset="1" stop-color="#8e1b2a"/></linearGradient>
 <linearGradient id="gBlue" x1="0" x2="1"><stop offset="0" stop-color="#1d4f86"/><stop offset=".45" stop-color="#3f8ad1"/><stop offset="1" stop-color="#1d4f86"/></linearGradient>
 <linearGradient id="gGreen" x1="0" x2="1"><stop offset="0" stop-color="#2d5e3a"/><stop offset=".45" stop-color="#5a9c63"/><stop offset="1" stop-color="#2d5e3a"/></linearGradient>
 <linearGradient id="gDark" x1="0" x2="1"><stop offset="0" stop-color="#2c2c3a"/><stop offset=".45" stop-color="#565870"/><stop offset="1" stop-color="#2c2c3a"/></linearGradient>
 <linearGradient id="gNavy" x1="0" x2="1"><stop offset="0" stop-color="#1e2a4a"/><stop offset=".45" stop-color="#3a4f86"/><stop offset="1" stop-color="#1e2a4a"/></linearGradient>
 <linearGradient id="gTeal" x1="0" x2="1"><stop offset="0" stop-color="#16696b"/><stop offset=".45" stop-color="#2fa7a3"/><stop offset="1" stop-color="#16696b"/></linearGradient>
 <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#e6b53e"/><stop offset="1" stop-color="#a8741a"/></linearGradient>
 <linearGradient id="gGoldH" x1="0" x2="1"><stop offset="0" stop-color="#a8741a"/><stop offset=".5" stop-color="#ffe28a"/><stop offset="1" stop-color="#a8741a"/></linearGradient>
 <linearGradient id="gFelt" x1="0" x2="1"><stop offset="0" stop-color="#d8cfb9"/><stop offset=".45" stop-color="#fffaf0"/><stop offset="1" stop-color="#cfc4aa"/></linearGradient>
 <linearGradient id="gFur" x1="0" x2="1"><stop offset="0" stop-color="#5b3818"/><stop offset=".5" stop-color="#9c6a35"/><stop offset="1" stop-color="#5b3818"/></linearGradient>
 <radialGradient id="gHair" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#4a3a33"/><stop offset="1" stop-color="#14100e"/></radialGradient>
 <radialGradient id="gHairBrown" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#8a5a35"/><stop offset="1" stop-color="#4a2c16"/></radialGradient>
 <radialGradient id="gEye" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7a4a26"/><stop offset="1" stop-color="#2a170a"/></radialGradient>
 <radialGradient id="gSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffe17a"/><stop offset="1" stop-color="#ffb93b"/></radialGradient>
 <radialGradient id="gSunGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></radialGradient>
 <radialGradient id="gMoon" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f3efd8"/><stop offset="1" stop-color="#d9d2b0"/></radialGradient>
 <radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8" stop-opacity="1"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
 <radialGradient id="gHeart" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9aa8"/><stop offset=".6" stop-color="#e8455b"/><stop offset="1" stop-color="#a51f35"/></radialGradient>
 <linearGradient id="gYurt" x1="0" x2="1"><stop offset="0" stop-color="#d9cdb0"/><stop offset=".45" stop-color="#fffaf0"/><stop offset="1" stop-color="#cbbd9a"/></linearGradient>
 <linearGradient id="gCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#f6ead0"/></linearGradient>
 <filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".25"/></filter>
 <filter id="fBlur"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

/* ---------- кейіпкерлер (Pixar-ға жақын, көлемді) ---------- */
function person(id,o){
  const skin = o.old ? "url(#gSkinOld)" : "url(#gSkin)";
  const robe = o.robe || "url(#gBlue)";
  let back="",front="",hat="",beard="",extra="";
  // артқы шаш
  if(o.hair==="braids") back=`<path d="M-60,-215 Q-72,-150 -58,-120 L58,-120 Q72,-150 60,-215 Z" fill="url(#gHair)"/>`;
  if(o.hair==="pony") back=`<path d="M40,-250 Q100,-230 92,-150 Q88,-120 70,-110 Q80,-160 50,-215 Z" fill="url(#gHairBrown)"/>`;
  // киім
  const robePath = o.short
    ? `<path d="M-52,-150 Q-62,-80 -66,-38 L66,-38 Q62,-80 52,-150 Z" fill="${robe}"/>`
    : `<path d="M-55,-150 Q-72,-60 -82,-8 Q0,6 82,-8 Q72,-60 55,-150 Z" fill="${robe}"/>`;
  let trim="";
  if(o.trim) trim = o.short ? `<path d="M0,-150 L0,-40" stroke="${o.trim}" stroke-width="6"/>`
                            : `<path d="M0,-150 L0,-4" stroke="${o.trim}" stroke-width="7"/><path d="M-55,-150 Q-72,-60 -82,-8" stroke="${o.trim}" stroke-width="5" fill="none"/><path d="M55,-150 Q72,-60 82,-8" stroke="${o.trim}" stroke-width="5" fill="none"/>`;
  const legs = o.short ? `<rect x="-38" y="-42" width="30" height="40" rx="10" fill="${o.legs||'#2c3550'}"/><rect x="8" y="-42" width="30" height="40" rx="10" fill="${o.legs||'#2c3550'}"/>` : "";
  const belt = o.belt ? `<rect x="-58" y="-92" width="116" height="12" rx="6" fill="${o.belt}"/><circle cx="0" cy="-86" r="8" fill="url(#gGold)"/>` : "";
  const collar = o.collar ? `<path d="M-26,-150 L0,-120 L26,-150 Z" fill="${o.collar}"/>` : "";
  if(o.hair==="braids") front=`<path d="M-58,-200 Q-70,-140 -56,-70" stroke="url(#gHair)" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M58,-200 Q70,-140 56,-70" stroke="url(#gHair)" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="-56" cy="-72" r="8" fill="url(#gGold)"/><circle cx="56" cy="-72" r="8" fill="url(#gGold)"/>`;
  // бас киім / шаш
  let hairFront="";
  if(o.hair==="braids") hairFront=`<path d="M-63,-196 Q-66,-266 0,-270 Q66,-266 63,-196 Q52,-236 6,-238 L0,-226 L-6,-238 Q-52,-236 -63,-196 Z" fill="url(#gHair)"/>`;
  if(o.hair==="short") hairFront=`<path d="M-62,-200 Q-62,-268 0,-270 Q62,-268 62,-200 Q50,-238 0,-240 Q-50,-238 -62,-200 Z" fill="url(#gHair)"/>`;
  if(o.hair==="pony") hairFront=`<path d="M-63,-196 Q-66,-268 0,-270 Q66,-268 63,-196 Q40,-250 -10,-236 Q-45,-232 -63,-196 Z" fill="url(#gHairBrown)"/>`;
  if(o.hair==="boy") hairFront=`<path d="M-63,-200 Q-66,-262 -20,-272 L-6,-284 L4,-270 L22,-282 L30,-266 Q66,-258 63,-200 Q48,-238 0,-240 Q-48,-238 -63,-200 Z" fill="url(#gHairBrown)"/>`;
  if(o.hat==="takiya") hat=`<path d="M-52,-232 Q0,-306 52,-232 Z" fill="url(#gRed)"/><rect x="-55" y="-240" width="110" height="14" rx="7" fill="url(#gGoldH)"/>
     <path d="M-30,-262 Q-15,-275 0,-262 Q15,-275 30,-262" stroke="#ffd76a" stroke-width="3" fill="none"/>
     <g id="${id}-feather"><path d="M18,-276 Q40,-330 62,-350 Q58,-310 26,-270 Z" fill="#fdfbf6" stroke="#cfc8b8" stroke-width="2"/><path d="M24,-278 Q44,-318 60,-344" stroke="#bdb5a3" stroke-width="2" fill="none"/></g>
     <circle cx="0" cy="-286" r="6" fill="url(#gGold)"/>`;
  if(o.hat==="kalpak") hat=`<path d="M-50,-232 L-26,-318 Q0,-338 26,-318 L50,-232 Z" fill="url(#gFelt)"/>
     <path d="M-22,-300 Q0,-312 22,-300" stroke="#b9a37a" stroke-width="3" fill="none"/>
     <path d="M-62,-236 Q0,-258 62,-236 L60,-222 Q0,-242 -60,-222 Z" fill="#1d1d24"/>
     <path d="M-40,-246 Q-20,-256 0,-248" stroke="#e6b53e" stroke-width="2.5" fill="none"/>`;
  if(o.hat==="dark") hat=`<path d="M-52,-228 Q-50,-286 0,-290 Q50,-286 52,-228 Z" fill="url(#gDark)"/>
     <path d="M-40,-248 Q-20,-262 0,-250 Q20,-262 40,-248" stroke="#e6b53e" stroke-width="3" fill="none"/>`;
  if(o.hat==="borik") hat=`<path d="M-40,-250 Q-36,-322 0,-328 Q36,-322 40,-250 Z" fill="url(#gRed)"/>
     <path d="M-70,-228 Q-76,-268 -44,-272 Q0,-290 44,-272 Q76,-268 70,-228 Q0,-246 -70,-228 Z" fill="url(#gFur)"/>
     <path d="M-60,-250 l6,-10 M-40,-262 l5,-10 M-18,-268 l4,-10 M4,-270 l4,-10 M26,-266 l5,-10 M48,-258 l6,-10" stroke="#3b220c" stroke-width="3"/>`;
  if(o.beard==="white"){beard=`<path d="M-52,-196 Q-56,-110 0,-92 Q56,-110 52,-196 Q36,-160 0,-160 Q-36,-160 -52,-196 Z" fill="#f4f1ea" stroke="#d8d2c4" stroke-width="2"/><path d="M-26,-172 Q-12,-182 0,-174 Q12,-182 26,-172 Q14,-166 0,-170 Q-14,-166 -26,-172 Z" fill="#ffffff" stroke="#d8d2c4"/>`}
  if(o.beard==="dark"){beard=`<path d="M-50,-196 Q-50,-128 0,-116 Q50,-128 50,-196 Q34,-160 0,-160 Q-34,-160 -50,-196 Z" fill="#3a2f2a"/><path d="M-26,-172 Q-12,-182 0,-174 Q12,-182 26,-172 Q14,-166 0,-170 Q-14,-166 -26,-172 Z" fill="#2a211d"/>`}
  const mood=o.mood||"smile";
  const mouth = mood==="sad" ? `<path d="M-12,-160 Q0,-170 12,-160" stroke="#8a3030" stroke-width="4" fill="none" stroke-linecap="round"/>`
             : mood==="stern" ? `<path d="M-12,-164 L12,-164" stroke="#7a3030" stroke-width="4" stroke-linecap="round"/>`
             : `<path d="M-14,-168 Q0,-152 14,-168 Z" fill="#b8414f"/><path d="M-9,-162 Q0,-158 9,-162" stroke="#ff9eae" stroke-width="3" fill="none"/>`;
  const brows = mood==="stern" ? `<path d="M-36,-226 L-12,-218" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/><path d="M36,-226 L12,-218" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/>`
              : mood==="sad" ? `<path d="M-36,-216 L-12,-224" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/><path d="M36,-216 L12,-224" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/>`
              : `<path d="M-36,-220 Q-24,-230 -12,-222" stroke="#3a2a20" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M36,-220 Q24,-230 12,-222" stroke="#3a2a20" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const browCol = o.beard==="white" ? brows.replaceAll("#3a2a20","#e8e4da") : brows;
  const lashes = o.lashes ? `<path d="M-34,-206 l-6,-6 M-30,-210 l-4,-7 M34,-206 l6,-6 M30,-210 l4,-7" stroke="#1c120c" stroke-width="3" stroke-linecap="round"/>` : "";
  const arm = (side)=>{
    const sx = side==="L"?-50:50;
    const sleeve = o.sleeve || robe;
    return `<g id="${id}-arm${side}" transform="translate(${sx},-140) rotate(${side==="L"?12:-12})">
      <rect x="-13" y="-4" width="26" height="82" rx="13" fill="${sleeve}"/>
      <circle cx="0" cy="84" r="13" fill="${skin}"/>
      ${o.holds && side==="R" ? o.holds : ""}
    </g>`;
  };
  return `<g id="${id}">
    <ellipse cx="0" cy="2" rx="${o.short?60:86}" ry="13" fill="#000" opacity=".18"/>
    ${legs}
    ${back}
    <g id="${id}-body">${robePath}${trim}${collar}${belt}${front}${arm("L")}${arm("R")}</g>
    <rect x="-14" y="-160" width="28" height="22" fill="${skin}"/>
    <g id="${id}-head">
      <ellipse cx="-61" cy="-198" rx="11" ry="15" fill="${skin}"/><ellipse cx="61" cy="-198" rx="11" ry="15" fill="${skin}"/>
      <circle cx="0" cy="-200" r="64" fill="${skin}"/>
      ${hairFront}
      ${hat}
      <g id="${id}-eyes">
        <ellipse cx="-24" cy="-196" rx="12" ry="15" fill="#fff"/><ellipse cx="24" cy="-196" rx="12" ry="15" fill="#fff"/>
        <circle cx="-22" cy="-194" r="8.5" fill="url(#gEye)"/><circle cx="26" cy="-194" r="8.5" fill="url(#gEye)"/>
        <circle cx="-19" cy="-198" r="3" fill="#fff"/><circle cx="29" cy="-198" r="3" fill="#fff"/>
      </g>
      ${lashes}
      ${browCol}
      <ellipse cx="-40" cy="-172" rx="11" ry="7" fill="#ff7b8a" opacity=".38"/><ellipse cx="40" cy="-172" rx="11" ry="7" fill="#ff7b8a" opacity=".38"/>
      <path d="M-3,-186 Q0,-178 4,-182" stroke="#c98563" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${beard}
      ${mouth}
    </g>
  </g>`;
}
function animPerson(id, t, opt={}){
  // жыпылықтау
  const bp = (t*0.37 + (opt.seed||0)) % 1;
  const blink = bp<0.035 ? 0.12 : 1;
  setT(id+"-eyes",`translate(0,-196) scale(1,${blink}) translate(0,196)`);
  const tilt = Math.sin(t*1.3+(opt.seed||0)*7)*(opt.tilt??3);
  setT(id+"-head",`rotate(${tilt.toFixed(2)},0,-150)`);
  const sw = opt.walk ? Math.sin(t*8)*22 : Math.sin(t*1.6+(opt.seed||0))*4;
  if(opt.armR===undefined) setT(id+"-armR",`translate(50,-140) rotate(${(-12 - sw).toFixed(2)})`);
  else setT(id+"-armR",`translate(50,-140) rotate(${opt.armR.toFixed(2)})`);
  if(opt.armL===undefined) setT(id+"-armL",`translate(-50,-140) rotate(${(12 + sw).toFixed(2)})`);
  else setT(id+"-armL",`translate(-50,-140) rotate(${opt.armL.toFixed(2)})`);
  setT(id+"-feather",`rotate(${(Math.sin(t*3)*6).toFixed(2)},22,-272)`);
}
function place(id,x,y,s,flip=false,extra=""){
  setT(id+"-wrap",`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(flip?-s:s).toFixed(3)},${s.toFixed(3)}) ${extra}`);
}
const wrap=(id,svg)=>`<g id="${id}-wrap">${svg}</g>`;

/* ---------- фон элементтері ---------- */
function yurt(x,y,s,door="#c8452f"){
  return `<g transform="translate(${x},${y}) scale(${s})">
    <ellipse cx="0" cy="2" rx="72" ry="10" fill="#000" opacity=".15"/>
    <path d="M-62,0 L-62,-52 Q-56,-98 0,-108 Q56,-98 62,-52 L62,0 Z" fill="url(#gYurt)"/>
    <path d="M-62,-56 Q0,-66 62,-56 L62,-44 Q0,-54 -62,-44 Z" fill="#b9333d"/>
    <path d="M-56,-50 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6 l8,-6 l8,6" stroke="#ffd76a" stroke-width="2" fill="none"/>
    <path d="M-18,-108 Q0,-114 18,-108" stroke="#a7895a" stroke-width="5" fill="none"/>
    <rect x="-15" y="-40" width="30" height="40" rx="3" fill="${door}"/>
    <path d="M-10,-30 h20 M-10,-20 h20 M-10,-10 h20" stroke="#ffd76a" stroke-width="2"/>
  </g>`;
}
function cloud(id,x,y,s){return `<g id="${id}" transform="translate(${x},${y}) scale(${s})" opacity=".95"><ellipse cx="0" cy="0" rx="60" ry="26" fill="#fff"/><circle cx="-28" cy="-14" r="26" fill="#fff"/><circle cx="12" cy="-24" r="32" fill="#fff"/><circle cx="44" cy="-6" r="22" fill="#fff"/><ellipse cx="0" cy="12" rx="62" ry="10" fill="#dfeaf3"/></g>`}
function heart(id,s,fill="url(#gHeart)"){return `<g id="${id}"><path transform="scale(${s})" d="M0,30 C-50,-5 -40,-45 -12,-42 C-3,-41 0,-34 0,-30 C0,-34 3,-41 12,-42 C40,-45 50,-5 0,30 Z" fill="${fill}"/><ellipse transform="scale(${s})" cx="-16" cy="-28" rx="7" ry="4" fill="#fff" opacity=".6"/></g>`}
function bird(id){return `<path id="${id}" d="M-14,0 Q-7,-8 0,0 Q7,-8 14,0" stroke="#3b4a5a" stroke-width="3" fill="none" stroke-linecap="round"/>`}
function hills(col1,col2,col3){
  return `<path d="M0,470 Q200,400 420,450 T860,430 T1280,450 L1280,720 L0,720 Z" fill="${col1}"/>
  <path d="M0,530 Q260,470 520,520 T1040,500 T1280,520 L1280,720 L0,720 Z" fill="${col2}"/>
  <path d="M0,600 Q300,560 640,600 T1280,590 L1280,720 L0,720 Z" fill="${col3}"/>`;
}
function ornamentCorner(x,y,s,rot,col="#d6a93a"){
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round">
    <path d="M0,0 C30,0 40,30 20,40 C5,47 -5,30 10,22"/><path d="M0,0 C0,30 30,40 40,20 C47,5 30,-5 22,10"/><circle cx="0" cy="0" r="5" fill="${col}"/></g>`;
}
function stars(prefix,n,seed,ymax=420){
  let s="";let r=seed;
  const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};
  for(let i=0;i<n;i++){s+=`<circle id="${prefix}${i}" cx="${(rnd()*1280).toFixed(0)}" cy="${(rnd()*ymax).toFixed(0)}" r="${(1+rnd()*2.4).toFixed(1)}" fill="#fffbe6"/>`}
  return s;
}
function twinkle(prefix,n,t){for(let i=0;i<n;i++){setO(prefix+i,0.35+0.65*Math.abs(Math.sin(t*(0.8+(i%5)*0.3)+i)))}}


window.ART={DEFS,person,animPerson,place,wrap,yurt,cloud,heart,bird,hills,ornamentCorner,stars,twinkle};
})();
