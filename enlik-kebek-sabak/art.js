/* «Еңлік-Кебек» сабағына арналған ортақ суреттер кітапханасы.
   Кейіпкерлер жұмсақ 3D (мультфильм) стилінде, тек SVG арқылы салынған.
   Сайт, видео және жұмыс парақтары осы файлды бірге қолданады. */
(function (global) {
  let uid = 0;
  const next = (p) => p + '_' + (++uid);

  const PRESETS = {
    kebek:     { skin: '#F2C49B', skinDark: '#D99A6C', hair: '#2B1B12', robe: '#3B82C4', robeDark: '#1F4E87', trim: '#F2C14E', hat: 'kalpak', beard: 'none', braids: false, prop: 'sword', mouth: 'smile', brows: 'bold' },
    enlik:     { skin: '#F7D0B0', skinDark: '#E2A47E', hair: '#231510', robe: '#E0607E', robeDark: '#A8334F', trim: '#F7D774', hat: 'boryk', beard: 'none', braids: true, prop: 'none', mouth: 'smile', lashes: true },
    kengirbai: { skin: '#E8B68C', skinDark: '#C98C5E', hair: '#EDEDED', robe: '#4E8B5A', robeDark: '#2F5E3A', trim: '#E0B84C', hat: 'tymak', beard: 'white', braids: false, prop: 'staff', mouth: 'calm', brows: 'white' },
    shakarim:  { skin: '#EDBF95', skinDark: '#CF9468', hair: '#2A1C14', robe: '#6B5BA8', robeDark: '#433676', trim: '#E9C46A', hat: 'takiya', beard: 'dark', braids: false, prop: 'pen', mouth: 'calm' },
    auezov:    { skin: '#F0C7A0', skinDark: '#D29C72', hair: '#1E1612', robe: '#5A6B7D', robeDark: '#36424F', trim: '#D9DEE4', hat: 'none', beard: 'none', braids: false, prop: 'book', mouth: 'smile', suit: true },
    student:   { skin: '#F4CDA8', skinDark: '#DDA27A', hair: '#2E1F16', robe: '#2E8BC0', robeDark: '#1C5F86', trim: '#FFFFFF', hat: 'none', beard: 'none', braids: false, prop: 'book', mouth: 'smile', suit: true },
    elder:     { skin: '#E6B48A', skinDark: '#C4875B', hair: '#E6E6E6', robe: '#8C5A3C', robeDark: '#5E3A25', trim: '#E0B84C', hat: 'tymak', beard: 'white', braids: false, prop: 'staff', mouth: 'calm', brows: 'white' }
  };

  function hat(o, id) {
    switch (o.hat) {
      case 'kalpak':
        return `<path d="M52 82 Q58 22 100 16 Q142 22 148 82 Z" fill="url(#${id}_hat)"/>
          <path d="M44 84 Q100 66 156 84 L152 96 Q100 80 48 96 Z" fill="#2B2A33"/>
          <path d="M100 18 L100 72" stroke="#D9CBB0" stroke-width="2" opacity=".6"/>
          <path d="M70 40 Q100 30 130 40" stroke="${o.trim}" stroke-width="3" fill="none" opacity=".8"/>`;
      case 'boryk':
        return `<path d="M56 78 Q60 30 100 26 Q140 30 144 78 Z" fill="url(#${id}_hat)"/>
          <path d="M66 50 Q100 40 134 50" stroke="${o.trim}" stroke-width="4" fill="none"/>
          <circle cx="100" cy="46" r="5" fill="${o.trim}"/>
          <ellipse cx="100" cy="82" rx="54" ry="14" fill="url(#${id}_fur)"/>
          <path d="M100 28 Q92 6 104 -6 Q112 8 104 28 Z" fill="#FFFFFF" stroke="#D8D2C6" stroke-width="1.5"/>
          <path d="M100 26 Q106 4 118 -2 Q116 14 106 28 Z" fill="#F4EFE6" stroke="#D8D2C6" stroke-width="1.5"/>`;
      case 'tymak':
        return `<path d="M50 84 Q50 26 100 22 Q150 26 150 84 Z" fill="url(#${id}_hat)"/>
          <ellipse cx="100" cy="84" rx="58" ry="16" fill="url(#${id}_fur)"/>
          <path d="M44 84 Q36 120 52 136 Q62 118 58 92 Z" fill="url(#${id}_fur)"/>
          <path d="M156 84 Q164 120 148 136 Q138 118 142 92 Z" fill="url(#${id}_fur)"/>
          <circle cx="100" cy="24" r="6" fill="${o.trim}"/>`;
      case 'takiya':
        return `<path d="M58 74 Q62 38 100 36 Q138 38 142 74 Q100 64 58 74 Z" fill="url(#${id}_hat)"/>
          <path d="M70 62 L80 50 L90 62 L100 50 L110 62 L120 50 L130 62" stroke="${o.trim}" stroke-width="3" fill="none"/>`;
      default: return '';
    }
  }

  function hairBack(o) {
    if (o.braids) {
      return `<path d="M56 96 Q44 150 58 214 Q66 222 72 212 Q62 150 72 104 Z" fill="${o.hair}"/>
        <path d="M144 96 Q156 150 142 214 Q134 222 128 212 Q138 150 128 104 Z" fill="${o.hair}"/>
        <circle cx="64" cy="218" r="6" fill="${o.trim}"/><circle cx="136" cy="218" r="6" fill="${o.trim}"/>`;
    }
    return '';
  }

  function hairFront(o) {
    if (o.hat === 'none') {
      return `<path d="M54 98 Q50 50 100 46 Q150 50 146 98 Q138 70 112 66 Q100 78 78 70 Q60 78 54 98 Z" fill="${o.hair}"/>`;
    }
    if (o.braids) return `<path d="M58 92 Q70 70 100 72 Q130 70 142 92 Q122 80 100 84 Q78 80 58 92 Z" fill="${o.hair}"/>`;
    return `<path d="M58 92 Q64 80 78 78 L74 96 Z M142 92 Q136 80 122 78 L126 96 Z" fill="${o.hair}"/>`;
  }

  function beard(o) {
    if (o.beard === 'white')
      return `<path d="M62 116 Q66 176 100 196 Q134 176 138 116 Q128 140 100 142 Q72 140 62 116 Z" fill="#F4F4F2" stroke="#DADAD6" stroke-width="1.5"/>
        <path d="M80 128 Q100 120 120 128 Q110 134 100 132 Q90 134 80 128 Z" fill="#FFFFFF"/>
        <path d="M86 150 Q100 170 114 150" stroke="#DADAD6" stroke-width="2" fill="none"/>`;
    if (o.beard === 'dark')
      return `<path d="M66 120 Q72 166 100 174 Q128 166 134 120 Q124 140 100 142 Q76 140 66 120 Z" fill="${o.hair}"/>
        <path d="M84 128 Q100 122 116 128 Q108 133 100 131 Q92 133 84 128 Z" fill="${o.hair}"/>`;
    return '';
  }

  function prop(o, id) {
    switch (o.prop) {
      case 'staff': return `<rect x="160" y="120" width="8" height="134" rx="4" fill="#8B5A2B"/><circle cx="164" cy="118" r="10" fill="${o.trim}"/>`;
      case 'sword': return `<path d="M156 172 L166 246" stroke="#6B4B2A" stroke-width="7" stroke-linecap="round"/><path d="M148 176 L172 170" stroke="${o.trim}" stroke-width="5" stroke-linecap="round"/>`;
      case 'pen': return `<path d="M150 150 Q176 118 186 96 Q178 132 158 160 Z" fill="#FFFFFF" stroke="#C9C2B4" stroke-width="1.5"/><path d="M152 158 L146 172" stroke="#3A3A3A" stroke-width="3"/>`;
      case 'book': return `<g transform="translate(118 168) rotate(-8)"><rect width="56" height="40" rx="4" fill="#C9A227"/><rect x="4" y="3" width="48" height="34" rx="3" fill="#FFF6DC"/><path d="M28 3 V37" stroke="#C9A227" stroke-width="2"/></g>`;
      default: return '';
    }
  }

  function mouth(o) {
    if (o.mouth === 'sad') return `<path d="M88 132 Q100 124 112 132" stroke="#7A3B2E" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    if (o.mouth === 'calm') return `<path d="M90 128 Q100 133 110 128" stroke="#7A3B2E" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return `<path d="M86 124 Q100 140 114 124 Q100 131 86 124 Z" fill="#9C3D33"/><path d="M92 129 Q100 134 108 129" fill="#F28B82"/>`;
  }

  /** Кейіпкердің SVG суреті. kind: kebek | enlik | kengirbai | shakarim | auezov | student | elder */
  function character(kind, extra) {
    const o = Object.assign({}, PRESETS[kind] || PRESETS.student, extra || {});
    const id = next('ch');
    const browColor = o.brows === 'white' ? '#E8E8E8' : o.hair;
    const browW = o.brows === 'bold' ? 5 : 4;
    return `<svg class="char char-${kind}" viewBox="0 -14 200 278" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${kind}">
      <defs>
        <radialGradient id="${id}_skin" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#FFF1E2"/><stop offset=".35" stop-color="${o.skin}"/><stop offset="1" stop-color="${o.skinDark}"/></radialGradient>
        <linearGradient id="${id}_robe" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.robe}"/><stop offset="1" stop-color="${o.robeDark}"/></linearGradient>
        <radialGradient id="${id}_hat" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${o.hat === 'kalpak' ? '#FFFFFF' : o.hat === 'boryk' ? '#F07A92' : o.hat === 'tymak' ? '#7A5A3A' : '#3D3A5C'}"/><stop offset="1" stop-color="${o.hat === 'kalpak' ? '#E2D6BE' : o.hat === 'boryk' ? '#B03454' : o.hat === 'tymak' ? '#4A3220' : '#24223A'}"/></radialGradient>
        <linearGradient id="${id}_fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EEE2"/><stop offset="1" stop-color="#CDBFA8"/></linearGradient>
        <radialGradient id="${id}_shine" cx="30%" cy="25%" r="40%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="100" cy="254" rx="62" ry="9" fill="#000" opacity=".16"/>
      ${hairBack(o)}
      <path d="M50 254 Q46 176 100 156 Q154 176 150 254 Z" fill="url(#${id}_robe)"/>
      ${o.suit
        ? `<path d="M84 160 L100 200 L116 160 Z" fill="#FFFFFF"/><path d="M96 170 L100 196 L104 170 Z" fill="${o.robeDark}"/>`
        : `<path d="M100 158 L84 254 M100 158 L116 254" stroke="${o.trim}" stroke-width="5" fill="none"/><path d="M86 160 Q100 172 114 160" stroke="${o.trim}" stroke-width="4" fill="none"/>`}
      <path d="M54 190 Q44 214 52 236" stroke="url(#${id}_robe)" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M146 190 Q156 214 148 236" stroke="url(#${id}_robe)" stroke-width="22" stroke-linecap="round" fill="none"/>
      <circle cx="52" cy="240" r="9" fill="url(#${id}_skin)"/><circle cx="148" cy="240" r="9" fill="url(#${id}_skin)"/>
      ${prop(o, id)}
      <rect x="88" y="138" width="24" height="24" rx="8" fill="${o.skinDark}"/>
      <circle cx="54" cy="108" r="10" fill="url(#${id}_skin)"/><circle cx="146" cy="108" r="10" fill="url(#${id}_skin)"/>
      <circle cx="100" cy="102" r="48" fill="url(#${id}_skin)"/>
      ${hairFront(o)}
      <path d="M76 ${o.brows === 'bold' ? 90 : 92} Q84 86 92 ${o.brows === 'bold' ? 90 : 92}" stroke="${browColor}" stroke-width="${browW}" stroke-linecap="round" fill="none"/>
      <path d="M108 ${o.brows === 'bold' ? 90 : 92} Q116 86 124 ${o.brows === 'bold' ? 90 : 92}" stroke="${browColor}" stroke-width="${browW}" stroke-linecap="round" fill="none"/>
      <ellipse cx="84" cy="106" rx="7.5" ry="9.5" fill="#2B1B14"/><ellipse cx="116" cy="106" rx="7.5" ry="9.5" fill="#2B1B14"/>
      <circle cx="86.5" cy="102.5" r="3" fill="#fff"/><circle cx="118.5" cy="102.5" r="3" fill="#fff"/>
      <circle cx="82" cy="109" r="1.4" fill="#fff" opacity=".8"/><circle cx="114" cy="109" r="1.4" fill="#fff" opacity=".8"/>
      ${o.lashes ? `<path d="M76 100 L72 96 M92 100 L95 96 M108 100 L105 96 M124 100 L128 96" stroke="#2B1B14" stroke-width="2.4" stroke-linecap="round"/>` : ''}
      <ellipse cx="73" cy="121" rx="9" ry="5.5" fill="#F08A8A" opacity=".45"/><ellipse cx="127" cy="121" rx="9" ry="5.5" fill="#F08A8A" opacity=".45"/>
      <path d="M98 110 Q96 118 101 119" stroke="${o.skinDark}" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${o.beard === 'none' ? mouth(o) : ''}
      ${beard(o)}
      ${o.beard !== 'none' ? `<path d="M90 130 Q100 135 110 130" stroke="#7A3B2E" stroke-width="3" fill="none" stroke-linecap="round"/>` : ''}
      ${hat(o, id)}
      <circle cx="100" cy="102" r="48" fill="url(#${id}_shine)"/>
    </svg>`;
  }

  /** Киіз үй */
  function yurt(color) {
    const id = next('yt'); color = color || '#FBF3E2';
    return `<svg viewBox="0 0 220 170" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${color}"/></linearGradient></defs>
      <ellipse cx="110" cy="164" rx="100" ry="7" fill="#000" opacity=".12"/>
      <path d="M20 160 L20 92 Q110 40 200 92 L200 160 Z" fill="url(#${id})" stroke="#C9B48A" stroke-width="2"/>
      <path d="M30 92 Q110 6 190 92 Q110 62 30 92 Z" fill="url(#${id})" stroke="#C9B48A" stroke-width="2"/>
      <path d="M20 104 Q110 76 200 104" stroke="#C0392B" stroke-width="7" fill="none"/>
      <path d="M20 104 Q110 76 200 104" stroke="#E9C46A" stroke-width="2" fill="none" stroke-dasharray="6 6"/>
      <ellipse cx="110" cy="34" rx="16" ry="6" fill="#B08D57"/>
      <path d="M92 160 L92 116 Q110 106 128 116 L128 160 Z" fill="#B5462F"/>
      <path d="M98 160 L98 120 Q110 113 122 120 L122 160" stroke="#E9C46A" stroke-width="2" fill="none"/>
    </svg>`;
  }

  /** Алтын құмсағат. sand = 0..1 (жоғарғы бөліктегі құм үлесі) */
  function hourglass(sand) {
    const id = next('hg'); const s = sand == null ? 0.6 : sand;
    const topY = 46 + (1 - s) * 70; const botH = (1 - s) * 66;
    return `<svg class="hourglass" viewBox="0 0 160 240" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${id}_g" x1="0" x2="1"><stop offset="0" stop-color="#9A7414"/><stop offset=".45" stop-color="#F6D77A"/><stop offset=".55" stop-color="#FFF0B8"/><stop offset="1" stop-color="#9A7414"/></linearGradient>
        <linearGradient id="${id}_s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3CF6A"/><stop offset="1" stop-color="#D9A632"/></linearGradient>
        <clipPath id="${id}_top"><path d="M34 40 L126 40 Q122 96 86 118 L74 118 Q38 96 34 40 Z"/></clipPath>
        <clipPath id="${id}_bot"><path d="M74 122 L86 122 Q122 144 126 200 L34 200 Q38 144 74 122 Z"/></clipPath>
      </defs>
      <rect x="18" y="18" width="124" height="20" rx="8" fill="url(#${id}_g)"/>
      <rect x="18" y="202" width="124" height="20" rx="8" fill="url(#${id}_g)"/>
      <path d="M34 40 L126 40 Q122 96 86 118 L86 122 Q122 144 126 200 L34 200 Q38 144 74 122 L74 118 Q38 96 34 40 Z" fill="#EAF6FB" opacity=".75" stroke="#C9A227" stroke-width="3"/>
      <g clip-path="url(#${id}_top)"><rect class="hg-top" x="30" y="${topY}" width="100" height="90" fill="url(#${id}_s)"/></g>
      <g clip-path="url(#${id}_bot)"><path class="hg-bot" d="M30 200 L30 ${200 - botH * 0.6} Q80 ${200 - botH * 1.25} 130 ${200 - botH * 0.6} L130 200 Z" fill="url(#${id}_s)"/></g>
      ${s > 0.01 && s < 0.99 ? `<rect x="78.5" y="118" width="3" height="${Math.max(8, 78 - botH)}" fill="#E3B544"/>` : ''}
      <path d="M44 48 Q46 80 66 100" stroke="#fff" stroke-width="5" opacity=".6" fill="none" stroke-linecap="round"/>
      <rect x="20" y="36" width="8" height="168" rx="4" fill="url(#${id}_g)"/><rect x="132" y="36" width="8" height="168" rx="4" fill="url(#${id}_g)"/>
    </svg>`;
  }

  /** Қазақ ою-өрнегі (қошқар мүйіз) - жолақ */
  function ornament(color, w) {
    color = color || '#C9A227'; w = w || 400;
    const n = Math.round(w / 40); let d = '';
    for (let i = 0; i < n; i++) {
      const x = i * 40;
      d += `M${x + 20} 22 Q${x + 8} 22 ${x + 8} 12 Q${x + 8} 4 ${x + 15} 4 Q${x + 20} 4 ${x + 20} 10 M${x + 20} 22 Q${x + 32} 22 ${x + 32} 12 Q${x + 32} 4 ${x + 25} 4 Q${x + 20} 4 ${x + 20} 10 `;
    }
    return `<svg viewBox="0 0 ${n * 40} 26" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="${d}" stroke="${color}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M0 24 H${n * 40}" stroke="${color}" stroke-width="2"/></svg>`;
  }

  global.Art = { character, yurt, hourglass, ornament, PRESETS };
})(typeof window !== 'undefined' ? window : globalThis);
