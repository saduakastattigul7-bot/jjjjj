/* Ортақ SVG суреттер: жұмсақ 3D көлемді («анимациялық фильм» стиліндегі) кейіпкерлер мен заттар.
   Сайт, бейнеролик және PDF жұмыс парақтары осы файлды пайдаланады. */
(function () {
  let uid = 0;
  const id = p => p + (++uid);

  /* Бала кейіпкері. opts: skin, hair, shirt, girl, cap, mood('smile'|'sad'|'wow'), w (ені px) */
  function kid(o = {}) {
    const skin = o.skin || '#F2C29B', hair = o.hair || '#3B2416', shirt = o.shirt || '#5BA8E0';
    const g = id('k'), mood = o.mood || 'smile';
    const mouth = mood === 'sad'
      ? '<path d="M88 150 Q100 141 112 150" stroke="#7A3B2E" stroke-width="5" fill="none" stroke-linecap="round"/>'
      : mood === 'wow'
        ? '<ellipse cx="100" cy="150" rx="9" ry="11" fill="#7A2E2E"/><ellipse cx="100" cy="154" rx="6" ry="5" fill="#E8737A"/>'
        : '<path d="M84 144 Q100 162 116 144 Q100 152 84 144Z" fill="#8E3A33"/><path d="M90 150 Q100 157 110 150" fill="#F08A8F"/>';
    const brow = mood === 'sad'
      ? '<path d="M62 92 Q74 84 84 90" /><path d="M116 90 Q126 84 138 92"/>'
      : '<path d="M62 88 Q73 80 85 86"/><path d="M115 86 Q127 80 138 88"/>';
    const girlHair = o.girl
      ? `<path d="M30 120 Q22 30 100 26 Q178 30 170 120 L176 214 Q150 236 126 222 L74 222 Q50 236 24 214Z" fill="url(#${g}h)"/>
         <circle cx="26" cy="96" r="10" fill="${o.bow || '#F47C9B'}"/><circle cx="174" cy="96" r="10" fill="${o.bow || '#F47C9B'}"/>`
      : '';
    const topHair = o.cap
      ? `<path d="M40 86 Q44 28 100 26 Q156 28 160 86 Z" fill="url(#${g}c)"/><path d="M128 78 Q170 76 182 90 Q160 96 130 90Z" fill="${o.cap}" opacity=".95"/>
         <circle cx="100" cy="30" r="7" fill="#fff" opacity=".8"/>`
      : o.girl
        ? `<path d="M34 104 Q30 30 100 28 Q170 30 166 104 Q158 70 132 58 Q118 76 100 64 Q82 78 66 60 Q44 72 34 104Z" fill="url(#${g}h)"/>`
        : `<path d="M40 100 Q34 34 100 30 Q166 34 160 100 Q150 66 120 62 Q110 74 84 70 Q60 68 40 100Z" fill="url(#${g}h)"/>`;
    return `<svg viewBox="0 0 200 330" ${o.w ? `width="${o.w}"` : ''} class="kid ${o.cls || ''}" aria-hidden="true">
<defs>
 <radialGradient id="${g}s" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, -28)}"/></radialGradient>
 <radialGradient id="${g}h" cx="35%" cy="25%" r="80%"><stop offset="0" stop-color="${shade(hair, 45)}"/><stop offset=".6" stop-color="${hair}"/><stop offset="1" stop-color="${shade(hair, -25)}"/></radialGradient>
 <linearGradient id="${g}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(shirt, 35)}"/><stop offset=".55" stop-color="${shirt}"/><stop offset="1" stop-color="${shade(shirt, -30)}"/></linearGradient>
 <radialGradient id="${g}c" cx="35%" cy="25%" r="85%"><stop offset="0" stop-color="${shade(o.cap || '#F5C542', 45)}"/><stop offset="1" stop-color="${shade(o.cap || '#F5C542', -20)}"/></radialGradient>
 <radialGradient id="${g}e" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E4ECF3"/></radialGradient>
</defs>
<ellipse cx="100" cy="320" rx="62" ry="9" fill="#000" opacity=".12"/>
<path d="M58 232 Q100 214 142 232 L150 312 Q100 324 50 312Z" fill="url(#${g}b)"/>
<rect x="64" y="300" width="28" height="18" rx="9" fill="${shade(o.pants || '#3E5C8A', 0)}"/><rect x="108" y="300" width="28" height="18" rx="9" fill="${o.pants || '#3E5C8A'}"/>
<path d="M60 240 Q34 262 40 290" stroke="url(#${g}b)" stroke-width="20" fill="none" stroke-linecap="round"/>
<path d="M140 240 Q166 262 160 290" stroke="url(#${g}b)" stroke-width="20" fill="none" stroke-linecap="round"/>
<circle cx="40" cy="292" r="11" fill="url(#${g}s)"/><circle cx="160" cy="292" r="11" fill="url(#${g}s)"/>
<rect x="88" y="200" width="24" height="26" rx="8" fill="${shade(skin, -18)}"/>
${girlHair}
<circle cx="34" cy="122" r="14" fill="url(#${g}s)"/><circle cx="166" cy="122" r="14" fill="url(#${g}s)"/>
<ellipse cx="100" cy="118" rx="68" ry="86" fill="url(#${g}s)"/>
${topHair}
<g class="blink" style="transform-origin:100px 112px">
 <ellipse cx="74" cy="112" rx="17" ry="21" fill="url(#${g}e)"/><ellipse cx="126" cy="112" rx="17" ry="21" fill="url(#${g}e)"/>
 <circle cx="76" cy="116" r="11" fill="#5A3A22"/><circle cx="124" cy="116" r="11" fill="#5A3A22"/>
 <circle cx="76" cy="116" r="6" fill="#1E140D"/><circle cx="124" cy="116" r="6" fill="#1E140D"/>
 <circle cx="80" cy="110" r="4.5" fill="#fff"/><circle cx="128" cy="110" r="4.5" fill="#fff"/>
</g>
<g stroke="${shade(hair, -10)}" stroke-width="5" fill="none" stroke-linecap="round">${brow}</g>
<ellipse cx="100" cy="132" rx="7" ry="5" fill="${shade(skin, -22)}"/>
<ellipse cx="58" cy="140" rx="12" ry="7" fill="#F28B82" opacity=".45"/><ellipse cx="142" cy="140" rx="12" ry="7" fill="#F28B82" opacity=".45"/>
${mouth}
${o.extra || ''}
</svg>`;
  }

  function shade(hex, pct) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(pct > 0 ? v + (255 - v) * pct / 100 : v * (1 + pct / 100))));
    return '#' + ((1 << 24) + (f(r) << 16) + (f(gg) << 8) + f(b)).toString(16).slice(1);
  }

  /* Көлемді белгішелер */
  function ball(color, r = 50) {
    const g = id('o');
    return `<defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${shade(color, 30)}"/><stop offset="1" stop-color="${shade(color, -35)}"/></radialGradient></defs><circle r="${r}" fill="url(#${g})"/>`;
  }
  const icons = {
    heart: c => { const g = id('h'); return `<svg viewBox="0 0 120 110"><defs><radialGradient id="${g}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="${shade(c || '#EF5B6E', 25)}"/><stop offset="1" stop-color="${shade(c || '#EF5B6E', -35)}"/></radialGradient></defs><path d="M60 104 C10 70 0 44 8 26 C18 2 50 4 60 26 C70 4 102 2 112 26 C120 44 110 70 60 104Z" fill="url(#${g})"/></svg>`; },
    book: () => { const g = id('b'); return `<svg viewBox="0 0 160 120"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#EADFC5"/></linearGradient></defs><path d="M8 26 Q44 8 80 26 Q116 8 152 26 L152 108 Q116 92 80 110 Q44 92 8 108Z" fill="#C9A227"/><path d="M14 22 Q46 6 78 22 L78 102 Q46 88 14 102Z" fill="url(#${g})"/><path d="M82 22 Q114 6 146 22 L146 102 Q114 88 82 102Z" fill="url(#${g})"/><g stroke="#B9AD92" stroke-width="3" stroke-linecap="round"><path d="M26 40 Q46 32 66 38M26 54 Q46 46 66 52M26 68 Q46 60 66 66M94 38 Q114 32 134 40M94 52 Q114 46 134 54M94 66 Q114 60 134 68"/></g></svg>`; },
    shield: () => { const g = id('s'); return `<svg viewBox="0 0 120 140"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9FD3F5"/><stop offset=".5" stop-color="#4A9BD8"/><stop offset="1" stop-color="#2C6EA6"/></linearGradient></defs><path d="M60 6 L112 24 Q112 96 60 134 Q8 96 8 24Z" fill="url(#${g})" stroke="#E7C66B" stroke-width="7"/><path d="M60 40 Q62 58 80 60 Q62 62 60 82 Q58 62 40 60 Q58 58 60 40Z" fill="#FFE9A8"/><path d="M28 30 L60 18 L60 30Z" fill="#fff" opacity=".35"/></svg>`; },
    globe: () => { const g = id('g'); return `<svg viewBox="0 0 140 140"><defs><radialGradient id="${g}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#E6F6FF"/><stop offset=".3" stop-color="#7CC4EE"/><stop offset="1" stop-color="#2D79B3"/></radialGradient></defs><circle cx="70" cy="70" r="62" fill="url(#${g})"/><path d="M30 40 Q46 30 58 42 Q66 56 52 62 Q40 70 46 86 Q34 84 28 66Z M78 26 Q100 26 110 44 Q96 50 92 62 Q108 74 102 96 Q88 110 80 96 Q86 78 74 70 Q66 50 78 26Z" fill="#8FCB86"/><ellipse cx="48" cy="40" rx="18" ry="9" fill="#fff" opacity=".35"/></svg>`; },
    scroll: () => `<svg viewBox="0 0 150 170"><path d="M24 14 H126 Q138 14 138 28 V150 Q138 160 126 160 H24Z" fill="#FFF6DA" stroke="#C9A227" stroke-width="5"/><rect x="12" y="8" width="26" height="160" rx="13" fill="#E1B84A"/><rect x="18" y="12" width="8" height="150" rx="4" fill="#fff" opacity=".4"/><g stroke="#B79A52" stroke-width="5" stroke-linecap="round"><path d="M54 44H118M54 64H118M54 84H112M54 104H118M54 124H96"/></g><circle cx="112" cy="134" r="14" fill="#E25A5A"/><circle cx="108" cy="130" r="4" fill="#fff" opacity=".6"/></svg>`,
    bubble: c => `<svg viewBox="0 0 150 120"><path d="M20 10 H130 Q146 10 146 26 V72 Q146 88 130 88 H64 L34 112 L40 88 H20 Q4 88 4 72 V26 Q4 10 20 10Z" fill="${c || '#fff'}" stroke="#4A9BD8" stroke-width="5"/><circle cx="46" cy="50" r="8" fill="#4A9BD8"/><circle cx="75" cy="50" r="8" fill="#E7B53A"/><circle cx="104" cy="50" r="8" fill="#7DBB7A"/></svg>`,
    ball: () => `<svg viewBox="-60 -60 120 120">${ball('#F29E4C', 54)}<path d="M-54 0 Q0 -24 54 0 M0 -54 Q-22 0 0 54" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/></svg>`,
    scales: () => `<svg viewBox="0 0 160 150"><rect x="74" y="20" width="12" height="110" rx="6" fill="#C9A227"/><rect x="44" y="126" width="72" height="16" rx="8" fill="#B08A1E"/><path d="M20 36 H140" stroke="#C9A227" stroke-width="9" stroke-linecap="round"/><circle cx="80" cy="20" r="11" fill="#E8C75A"/><path d="M30 36 L10 82 H50Z M130 36 L110 82 H150Z" fill="none" stroke="#B08A1E" stroke-width="3"/><path d="M6 82 Q30 104 54 82Z M106 82 Q130 104 154 82Z" fill="#E8C75A"/></svg>`,
    hourglass: () => { const g = id('hg'); return `<svg viewBox="0 0 120 170"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#B8891B"/><stop offset=".5" stop-color="#F6D77A"/><stop offset="1" stop-color="#A97E15"/></linearGradient></defs><rect x="8" y="4" width="104" height="16" rx="8" fill="url(#${g})"/><rect x="8" y="150" width="104" height="16" rx="8" fill="url(#${g})"/><path d="M22 20 Q22 70 56 85 Q22 100 22 150 H98 Q98 100 64 85 Q98 70 98 20Z" fill="#EAF6FF" opacity=".75" stroke="#D8B04A" stroke-width="4"/><path class="sand-top" d="M32 34 H88 Q86 64 60 80 Q34 64 32 34Z" fill="#E7B53A"/><path class="sand-bot" d="M30 146 Q60 112 90 146Z" fill="#E7B53A"/><rect class="sand-stream" x="58" y="80" width="4" height="62" fill="#E7B53A"/><path d="M30 24 Q30 60 48 74" stroke="#fff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/></svg>`; },
    yurt: () => { const g = id('y'); return `<svg viewBox="0 0 220 170"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#E6D7B8"/></linearGradient></defs><ellipse cx="110" cy="162" rx="100" ry="8" fill="#000" opacity=".1"/><path d="M20 90 Q110 4 200 90Z" fill="url(#${g})" stroke="#C9A227" stroke-width="4"/><rect x="20" y="88" width="180" height="72" fill="url(#${g})" stroke="#C9A227" stroke-width="4"/><path d="M20 104 H200" stroke="#C84B4B" stroke-width="8"/><path d="M30 104 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" stroke="#E8C75A" stroke-width="3" fill="none"/><path d="M90 160 V122 Q110 108 130 122 V160Z" fill="#B5542C"/><path d="M110 122 V160" stroke="#8A3A1C" stroke-width="3"/><circle cx="110" cy="30" r="12" fill="#C9A227"/></svg>`; },
    sun: () => { const g = id('sun'); return `<svg viewBox="-100 -100 200 200"><defs><radialGradient id="${g}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFF8D6"/><stop offset=".5" stop-color="#FFD45E"/><stop offset="1" stop-color="#F2A93B"/></radialGradient></defs><g class="rays">${Array.from({ length: 16 }, (_, i) => `<path d="M0 -92 L7 -62 L-7 -62Z" fill="#FFD45E" opacity=".85" transform="rotate(${i * 22.5})"/>`).join('')}</g><circle r="54" fill="url(#${g})"/></svg>`; },
    star: c => `<svg viewBox="0 0 100 100"><path d="M50 4 L62 36 L96 38 L69 59 L79 94 L50 74 L21 94 L31 59 L4 38 L38 36Z" fill="${c || '#F2C14E'}" stroke="${shade(c || '#F2C14E', -25)}" stroke-width="3"/><path d="M50 14 L57 36 L40 38Z" fill="#fff" opacity=".5"/></svg>`
  };

  /* Қазақ оюы (қошқар мүйіз) — жолақ */
  function ornament(color = '#C9A227', n = 12) {
    const unit = `<path d="M0 20 C0 6 14 2 20 10 C26 18 18 26 12 22 M40 20 C40 6 26 2 20 10" stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M40 20 C40 34 26 38 20 30 C14 22 22 14 28 18 M0 20 C0 34 14 38 20 30" stroke="${color}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 ${n * 40} 40" preserveAspectRatio="xMidYMid meet" class="orn">${Array.from({ length: n }, (_, i) => `<g transform="translate(${i * 40} 0)">${unit}</g>`).join('')}</svg>`;
  }

  window.Art = { kid, icons, ornament, shade };
})();
