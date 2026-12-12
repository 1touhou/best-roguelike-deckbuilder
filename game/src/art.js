// All art is inline SVG drawn by code: card icons, map glyphs and the
// creatures of the stacks. No image files, no emoji, nothing to download.

const ICON_PATHS = {
  quill: 'M20 4c-6 0-12 6-13 13l-2 5 5-2C17 19 20 12 20 4zM7 17c2-5 6-9 10-11',
  shield: 'M12 3l7 3v6c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  wave: 'M2 9c3-3 6-3 10 0s7 3 10 0M2 15c3-3 6-3 10 0s7 3 10 0',
  page: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6',
  flask: 'M10 3h4M11 3v6l-5 9a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  flame: 'M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3-2-5 0 2-1 3-2 3 1-3 0-6-1-8z',
  book: 'M5 4h13a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1zM5 17a2 2 0 0 1 2-2h12',
  eye: 'M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  thorn: 'M12 21V8M12 8C12 5 9 4 6 4c0 4 2 6 6 4zM12 13c0-3 3-4 6-4 0 4-2 6-6 4z',
  hourglass: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9',
  swords: 'M5 3l11 11M19 3L8 14M5 3v4M5 3h4M19 3v4M19 3h-4M4 16l4 4M20 16l-4 4',
  skull: 'M12 3a7 7 0 0 1 7 7c0 3-1 4-2 6v3h-3v-3h-4v3H7v-3C6 14 5 13 5 10a7 7 0 0 1 7-7zM9 12h.01M15 12h.01',
  question: 'M9 9a3 3 0 1 1 4.6 2.3c-.9.4-1.6 1-1.6 2.7M12 18h.01',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v10M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.1 0 1.3-1.3 2.2-3 2.2-1.3 0-2.4-.5-3-1.5',
  campfire: 'M12 4c1 3-3 4.5-3 7.5a3.5 3.5 0 0 0 7 0C16 9 14.5 8 14 6c-.3 1.4-1 2-1.8 2C13 6.5 12.6 5 12 4zM4 20l16-3M20 20L4 17',
  chest: 'M4 10h16v9H4zM4 10c0-3 3-5 8-5s8 2 8 5M10 14h4v3h-4z',
  crown: 'M4 18h16M4 18l-1-9 5 4 4-7 4 7 5-4-1 9',
  bookmark: 'M7 3h10v18l-5-4-5 4z',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15 9l-2 6-4-2 2-6z',
  key: 'M14 10a5 5 0 1 1 5 5c0 .5-.1 1-.2 1.4L21 18v3h-3v-3h-3l-1.6-1.6A5 5 0 0 1 14 10zM15 9h.01',
  heart: 'M12 20S4 15 4 9a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z',
  lantern: 'M9 3h6M10 3v2h4V3M8 21h8M9 21l-1-3c-1-4 1-6 1-9h6c0 3 2 5 1 9l-1 3M12 12c.8 1.2.8 2.8 0 4-.8-1.2-.8-2.8 0-4z',
  knife: 'M5 19c6 0 13-6 14-14-8 1-14 8-14 14zM5 19l-2 2M5 15l4 4',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0',
  drop: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
  bolt: 'M13 2L4 14h6l-1 8 9-12h-6z',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z',
};

export function icon(name, size = 24, stroke = 'currentColor') {
  const d = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<path d="${d}"/></svg>`;
}

// Creature illustrations: layered silhouettes with glowing eyes, tinted per
// enemy hue. Each returns a full SVG string sized by CSS.
const CREATURES = {
  mite: (h) => `
    <ellipse cx="100" cy="128" rx="52" ry="40" fill="hsl(${h} 45% 26%)"/>
    <ellipse cx="100" cy="112" rx="38" ry="30" fill="hsl(${h} 50% 34%)"/>
    ${legs(h, 6)}
    <circle cx="84" cy="106" r="7" fill="#ffd98a"/><circle cx="116" cy="106" r="7" fill="#ffd98a"/>
    <circle cx="84" cy="106" r="3" fill="#1a1025"/><circle cx="116" cy="106" r="3" fill="#1a1025"/>
    <path d="M84 132q16 10 32 0" stroke="#ffd98a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M78 78q-14-22-30-24M122 78q14-22 30-24" stroke="hsl(${h} 50% 40%)" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  tome: (h) => `
    <path d="M48 44h104v118H48z" fill="hsl(${h} 55% 30%)"/>
    <path d="M48 44h14v118H48z" fill="hsl(${h} 60% 20%)"/>
    <path d="M70 62h62M70 78h62M70 94h44" stroke="hsl(${h} 70% 72%)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="122" r="8" fill="#ffe9a8"/><circle cx="120" cy="122" r="8" fill="#ffe9a8"/>
    <circle cx="88" cy="122" r="3.5" fill="#241203"/><circle cx="120" cy="122" r="3.5" fill="#241203"/>
    <path d="M78 148l8-10 8 10 8-10 8 10 8-10 8 10" stroke="#ffe9a8" stroke-width="4" fill="none" stroke-linejoin="round"/>
    <path d="M40 84q-18 8-14 30M160 84q18 8 14 30" stroke="hsl(${h} 55% 26%)" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  wisp: (h) => `
    <path d="M100 22c16 30-30 44-30 76a32 32 0 0 0 64 0c0-18-12-26-18-42-2 10-7 15-13 18 6-18 4-36-3-52z" fill="hsl(${h} 90% 55%)" opacity="0.92"/>
    <path d="M100 74c8 14-14 20-14 36a16 16 0 0 0 32 0c0-12-10-16-13-26-2 6-4 8-7 10 3-8 3-14 2-20z" fill="hsl(${h} 95% 74%)"/>
    <circle cx="88" cy="112" r="5" fill="#3a1c00"/><circle cx="112" cy="112" r="5" fill="#3a1c00"/>
    <ellipse cx="100" cy="128" rx="6" ry="8" fill="#3a1c00"/>
    <path d="M58 150q14 10 28 2M114 152q14 8 28-2" stroke="hsl(${h} 90% 60%)" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>`,
  rat: (h) => `
    <ellipse cx="98" cy="122" rx="58" ry="38" fill="hsl(${h} 35% 30%)"/>
    <path d="M140 108q34 6 34 30-26 6-44-8z" fill="hsl(${h} 40% 38%)"/>
    <circle cx="66" cy="82" r="16" fill="hsl(${h} 35% 30%)"/><circle cx="66" cy="82" r="8" fill="hsl(${h} 60% 62%)"/>
    <circle cx="150" cy="122" r="7" fill="#ff9db0"/><circle cx="132" cy="112" r="7" fill="#ffe9a8"/>
    <circle cx="132" cy="112" r="3" fill="#101a05"/>
    <path d="M150 136l-4 14M158 134l2 14" stroke="#fff6e0" stroke-width="5" stroke-linecap="round"/>
    <path d="M44 140q-30 14-14 34" stroke="hsl(${h} 55% 58%)" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${legs(h, 4)}`,
  scribe: (h) => `
    <path d="M62 178V84a38 38 0 0 1 76 0v94l-14-12-12 12-12-12-12 12-12-12z" fill="hsl(${h} 50% 28%)"/>
    <circle cx="100" cy="76" r="30" fill="hsl(${h} 45% 42%)"/>
    <path d="M70 66a30 30 0 0 1 60 0l4-20a34 20 0 0 0-68 0z" fill="hsl(${h} 55% 20%)"/>
    <circle cx="88" cy="78" r="6" fill="#bfeaff"/><circle cx="112" cy="78" r="6" fill="#bfeaff"/>
    <path d="M88 98q12 8 24 0" stroke="#bfeaff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M58 122q-24 16-16 40M142 122q24 16 16 40" stroke="hsl(${h} 50% 24%)" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M150 156l22-30-6 34z" fill="#ffe9a8"/>`,
  golem: (h) => `
    <rect x="44" y="52" width="112" height="118" rx="8" fill="hsl(${h} 45% 28%)"/>
    ${shelfBooks(h)}
    <rect x="44" y="52" width="112" height="14" fill="hsl(${h} 50% 18%)"/>
    <circle cx="82" cy="44" r="7" fill="#ffd98a"/><circle cx="118" cy="44" r="7" fill="#ffd98a"/>
    <path d="M44 84q-30 10-26 44M156 84q30 10 26 44" stroke="hsl(${h} 45% 24%)" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M66 170v14M134 170v14" stroke="hsl(${h} 45% 20%)" stroke-width="16" stroke-linecap="round"/>`,
  wraith: (h) => `
    <path d="M58 182V88a42 42 0 0 1 84 0v94l-16-14-13 14-13-14-13 14-13-14z" fill="hsl(${h} 55% 34%)" opacity="0.94"/>
    <ellipse cx="100" cy="84" rx="30" ry="34" fill="hsl(${h} 60% 78%)"/>
    <ellipse cx="88" cy="82" rx="6" ry="10" fill="#062a30"/><ellipse cx="112" cy="82" rx="6" ry="10" fill="#062a30"/>
    <ellipse cx="100" cy="106" rx="7" ry="11" fill="#062a30"/>
    <path d="M56 124q-26 6-30 34M144 124q26 6 30 34" stroke="hsl(${h} 55% 40%)" stroke-width="11" fill="none" stroke-linecap="round" opacity="0.85"/>
    ${saltCrystals(h)}`,
  jelly: (h) => `
    <path d="M44 104a56 48 0 0 1 112 0q-14 12-28 0t-28 0-28 0-28 0z" fill="hsl(${h} 70% 62%)" opacity="0.9"/>
    <path d="M60 92a40 34 0 0 1 80 0" fill="hsl(${h} 80% 76%)" opacity="0.8"/>
    <circle cx="84" cy="86" r="6" fill="#2a0a24"/><circle cx="116" cy="86" r="6" fill="#2a0a24"/>
    <path d="M88 102q12 8 24 0" stroke="#2a0a24" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${tentacles(h)}`,
  fiend: (h) => `
    <path d="M56 182V92a44 44 0 0 1 88 0v90l-15-13-14 13-15-13-14 13-15-13z" fill="hsl(${h} 55% 26%)"/>
    <path d="M64 62q-16-26-34-28 8 20 22 34M136 62q16-26 34-28-8 20-22 34" fill="hsl(${h} 60% 38%)"/>
    <circle cx="100" cy="84" r="34" fill="hsl(${h} 50% 36%)"/>
    <circle cx="86" cy="80" r="7" fill="#ffd98a"/><circle cx="114" cy="80" r="7" fill="#ffd98a"/>
    <circle cx="86" cy="80" r="3" fill="#20060c"/><circle cx="114" cy="80" r="3" fill="#20060c"/>
    <path d="M76 108l8-12 8 12 8-12 8 12 8-12 8 12" stroke="#ffe9a8" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <rect x="70" y="132" width="60" height="36" rx="4" fill="#f3e5c3"/>
    <path d="M78 144h44M78 156h32" stroke="hsl(${h} 60% 40%)" stroke-width="4" stroke-linecap="round"/>`,
  binder: (h) => `
    <rect x="50" y="40" width="100" height="140" rx="10" fill="hsl(${h} 45% 26%)"/>
    <rect x="50" y="40" width="18" height="140" fill="hsl(${h} 55% 16%)"/>
    <path d="M86 66h44M86 82h44" stroke="hsl(${h} 70% 74%)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="96" cy="112" r="8" fill="#e6d7ff"/><circle cx="126" cy="112" r="8" fill="#e6d7ff"/>
    <circle cx="96" cy="112" r="3.5" fill="#160a2e"/><circle cx="126" cy="112" r="3.5" fill="#160a2e"/>
    <path d="M92 142h40M92 142v14M104 142v14M116 142v14M128 142v14" stroke="#e6d7ff" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 96q-28 14-22 48M150 96q28 14 22 48" stroke="hsl(${h} 45% 22%)" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="150" r="10" fill="none" stroke="#ffd98a" stroke-width="5"/>
    <circle cx="166" cy="150" r="10" fill="none" stroke="#ffd98a" stroke-width="5"/>`,
  keeper: (h) => `
    <path d="M38 190V96a62 62 0 0 1 124 0v94l-20-16-21 16-21-16-21 16-21-16z" fill="hsl(${h} 55% 22%)"/>
    <path d="M58 190V104a42 42 0 0 1 84 0v86l-14-12-14 12-14-12-14 12-14-12z" fill="hsl(${h} 60% 30%)"/>
    <ellipse cx="100" cy="92" rx="34" ry="40" fill="hsl(${h} 50% 52%)"/>
    <path d="M62 66l14-30 12 22 12-32 12 32 12-22 14 30q-38-14-76 0z" fill="#e8c468"/>
    <circle cx="86" cy="90" r="7" fill="#aef1ff"/><circle cx="114" cy="90" r="7" fill="#aef1ff"/>
    <circle cx="86" cy="90" r="3" fill="#04121f"/><circle cx="114" cy="90" r="3" fill="#04121f"/>
    <path d="M82 122q18 12 36 0" stroke="#aef1ff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M40 130q-26 18-18 52M160 130q26 18 18 52" stroke="hsl(${h} 55% 18%)" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="156" r="13" fill="none" stroke="#e8c468" stroke-width="5"/>
    <path d="M100 143v26M87 156h26" stroke="#e8c468" stroke-width="4"/>`,
};

function legs(h, n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = 58 + i * (84 / Math.max(1, n - 1));
    s += `<path d="M${x} 158l${i < n / 2 ? -12 : 12} 22" stroke="hsl(${h} 45% 22%)" stroke-width="8" stroke-linecap="round"/>`;
  }
  return s;
}
function shelfBooks(h) {
  let s = '';
  const rows = [78, 112, 146];
  for (const y of rows) {
    let x = 54;
    let i = 0;
    while (x < 140) {
      const w = 9 + ((x * 7 + y) % 8);
      s += `<rect x="${x}" y="${y - 22}" width="${w}" height="24" fill="hsl(${(h + i * 47) % 360} 55% 42%)"/>`;
      x += w + 3; i++;
    }
    s += `<rect x="48" y="${y + 2}" width="104" height="5" fill="hsl(${h} 50% 16%)"/>`;
  }
  return s;
}
function saltCrystals(h) {
  let s = '';
  for (const [x, y, r] of [[52, 60, 9], [150, 52, 7], [162, 96, 6], [40, 108, 6]]) {
    s += `<path d="M${x} ${y - r}l${r} ${r}l-${r} ${r}l-${r}-${r}z" fill="hsl(${h} 70% 84%)" opacity="0.9"/>`;
  }
  return s;
}
function tentacles(h) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const x = 58 + i * 17;
    s += `<path d="M${x} 108q${i % 2 ? 12 : -12} 26 0 52q${i % 2 ? -8 : 8} 16 2 28" stroke="hsl(${h} 70% 66%)" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  }
  return s;
}

export function creatureArt(art, hue) {
  const draw = CREATURES[art] || CREATURES.mite;
  return `<svg class="creature" viewBox="0 0 200 200" aria-hidden="true">` +
    `<ellipse cx="100" cy="186" rx="62" ry="10" fill="rgba(0,0,0,0.35)"/>${draw(hue)}</svg>`;
}

// The librarian hero, seen from behind-left with her storm lantern.
export function heroArt() {
  return `<svg class="creature hero-creature" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="188" rx="54" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M64 188V102a36 36 0 0 1 72 0v86l-18-12-18 12-18-12z" fill="#173f4d"/>
    <path d="M64 188V102a36 36 0 0 1 72 0v20H64z" fill="#1f5568"/>
    <circle cx="100" cy="76" r="27" fill="#e8b98d"/>
    <path d="M72 74a28 28 0 0 1 56 0l6-16a34 24 0 0 0-68 0z" fill="#274b63"/>
    <path d="M70 58q30-18 60 0l-4 12q-26-12-52 0z" fill="#e8c468"/>
    <circle cx="90" cy="78" r="4" fill="#14202a"/><circle cx="110" cy="78" r="4" fill="#14202a"/>
    <path d="M90 92q10 6 20 0" stroke="#8a5a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M66 118q-26 10-30 38M134 118q24 8 30 30" stroke="#173f4d" stroke-width="15" fill="none" stroke-linecap="round"/>
    <g class="lantern-glow">
      <rect x="150" y="140" width="26" height="34" rx="5" fill="#2b2b33" stroke="#e8c468" stroke-width="3"/>
      <circle cx="163" cy="157" r="8" fill="#ffd98a"/>
      <path d="M156 140q7-12 14 0" stroke="#e8c468" stroke-width="3" fill="none"/>
    </g>
    <rect x="22" y="148" width="30" height="40" rx="4" fill="#7a3b2e" transform="rotate(-12 37 168)"/>
    <path d="M28 158h20M28 168h20" stroke="#f3e5c3" stroke-width="3" transform="rotate(-12 37 168)"/>
    <path d="M82 128h36" stroke="#e8c468" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
}

// Decorative flooded-shelf backdrop: rows of book spines above dark water.
export function backdropSvg() {
  let spines = '';
  let x = 0;
  let i = 0;
  while (x < 1280) {
    const w = 26 + ((i * 37) % 30);
    const h = 150 + ((i * 53) % 130);
    const hue = (190 + i * 29) % 360;
    spines += `<rect x="${x}" y="${330 - h}" width="${w - 4}" height="${h}" rx="3" fill="hsl(${hue} 38% ${13 + (i % 4) * 3}%)"/>`;
    spines += `<rect x="${x + 4}" y="${348 - h}" width="${w - 12}" height="5" fill="hsl(${hue} 60% 45%)" opacity="0.5"/>`;
    x += w; i++;
  }
  let spines2 = '';
  x = -10; i = 7;
  while (x < 1280) {
    const w = 34 + ((i * 41) % 34);
    const h = 110 + ((i * 61) % 110);
    const hue = (200 + i * 23) % 360;
    spines2 += `<rect x="${x}" y="${560 - h}" width="${w - 5}" height="${h}" rx="3" fill="hsl(${hue} 34% ${9 + (i % 3) * 3}%)"/>`;
    x += w; i++;
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="bg-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a2432"/><stop offset="0.55" stop-color="#0d3040"/>
        <stop offset="1" stop-color="#06161f"/>
      </linearGradient>
      <radialGradient id="lamp" cx="0.5" cy="0.38" r="0.55">
        <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.20"/>
        <stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#bg-grad)"/>
    ${spines}
    <rect y="330" width="1280" height="12" fill="#081c26"/>
    ${spines2}
    <rect y="560" width="1280" height="240" fill="#071e2a"/>
    <path d="M0 574q80-14 160 0t160 0 160 0 160 0 160 0 160 0 160 0 160 0v226H0z" fill="#0a2c3c" opacity="0.85"/>
    <path d="M0 574q80-14 160 0t160 0 160 0 160 0 160 0 160 0 160 0 160 0" stroke="#3f8ea6" stroke-width="3" fill="none" opacity="0.55"/>
    <rect width="1280" height="800" fill="url(#lamp)"/>
  </svg>`;
}
