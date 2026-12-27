/* Generates the five theme token blocks and proves their contrast before writing. */
const fs = require('fs');
const path = require('path');

const themes = [
  { id: 'bold-creative', name: 'Bold Creative', hint: 'Playful, expressive, high-energy.', bg: '#FFF4E6', ink: '#1A1A2E', primary: '#6C4AB6', accent: '#FF6B6B' },
  { id: 'calm-trust', name: 'Calm Trust', hint: 'Steady, clear, quietly confident.', bg: '#F4F6F8', ink: '#0B3C5D', primary: '#328CC1', accent: '#D9B310' },
  { id: 'fresh-wellness', name: 'Fresh Wellness', hint: 'Botanical, airy, restorative.', bg: '#D8F3DC', ink: '#1B4332', primary: '#52B788', accent: '#F9C74F' },
  { id: 'warm-lifestyle', name: 'Warm Lifestyle', hint: 'Terracotta, soft, welcoming.', bg: '#FFF1E6', ink: '#3E2C23', primary: '#C8553D', accent: '#F4B393' },
  { id: 'clean-minimal', name: 'Clean Minimal', hint: 'Neutral, crisp, distraction-free.', bg: '#E5E7EB', ink: '#222222', primary: '#6B7280', accent: '#2563EB' },
];

const WHITE = '#FFFFFF';
const DARK = '#0D0D12';

const hexToRgb = (hex) => {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) =>
  '#' +
  rgb
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
const mix = (a, b, t) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
};
const toRgba = (hex, alpha) => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};
const lum = (hex) => {
  const c = hexToRgb(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => {
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
const minCr = (fg, bgs) => Math.min(...bgs.map((bg) => cr(fg, bg)));

// Pick the largest t in [from, to] (stepping by step) for which test(t) stays true.
function maxPassing(test, from, to, step) {
  let best = null;
  for (let t = from; step > 0 ? t <= to + 1e-9 : t >= to - 1e-9; t += step) {
    if (test(t)) best = t;
    else if (best !== null) break;
  }
  return best;
}
function pickText(bg) {
  return cr(WHITE, bg) >= cr(DARK, bg) ? WHITE : DARK;
}

function buildTheme(theme) {
  const { bg, ink, primary, accent } = theme;
  const t = {};
  t.canvas = bg;
  t.ink = ink;
  t['surface-soft'] = mix(bg, WHITE, 0.62);
  t['surface-sunk'] = mix(bg, ink, 0.06);
  t['canvas-deep'] = mix(bg, ink, 0.04);
  t['ink-soft'] = mix(ink, bg, 0.25);
  t['ink-inverse'] = WHITE;

  const bgsForMuted = [t['canvas'], WHITE, t['surface-soft'], t['surface-sunk']];
  // Find the lightest muted ink that still keeps 4.6:1 on every light surface.
  let mutedT = 0;
  for (let x = 0; x <= 0.8; x += 0.005) {
    if (minCr(mix(ink, bg, x), bgsForMuted) >= 4.6) mutedT = x;
    else if (mutedT > 0) break;
  }
  let muted = mix(ink, bg, Math.floor(mutedT * 100) / 100);
  while (minCr(muted, bgsForMuted) < 4.6) {
    mutedT -= 0.01;
    muted = mix(ink, bg, mutedT);
  }
  t['ink-muted'] = muted;

  t.line = mix(bg, ink, 0.13);
  t['line-strong'] = mix(bg, ink, 0.28);

  const bgsForControl = [t['canvas'], WHITE, t['surface-soft'], t['surface-sunk']];
  let controlT = null;
  for (let x = 0.92; x >= 0.2; x -= 0.005) {
    if (minCr(mix(ink, WHITE, x), bgsForControl) >= 3.15) {
      controlT = x;
      break;
    }
  }
  if (controlT === null) throw new Error(`${theme.name}: no passing control border`);
  let control = mix(ink, WHITE, Math.floor(controlT * 100) / 100);
  while (minCr(control, bgsForControl) < 3.1) control = mix(ink, WHITE, (controlT -= 0.01));
  t.control = control;

  // Action colour: canonical primary when its own contrast allows it. If neither
  // white nor dark text is readable on the canonical primary, shift the button
  // surface just enough (while --nv-color-primary keeps the exact brand value).
  let sun = primary;
  let sunInk = pickText(primary);
  if (Math.max(cr(WHITE, primary), cr(DARK, primary)) < 4.6) {
    let darkenK = null;
    for (let k = 0.01; k <= 0.5; k += 0.005) {
      if (cr(WHITE, mix(primary, '#000000', k)) >= 4.65) {
        darkenK = k;
        break;
      }
    }
    let lightenK = null;
    for (let k = 0.01; k <= 0.7; k += 0.005) {
      if (cr(DARK, mix(primary, WHITE, k)) >= 4.65) {
        lightenK = k;
        break;
      }
    }
    // Prefer a white label when the brand colour only needs a small darkening.
    if (darkenK !== null && (lightenK === null || darkenK <= 0.12)) {
      sun = mix(primary, '#000000', darkenK + 0.005);
      sunInk = WHITE;
    } else if (lightenK !== null) {
      sun = mix(primary, WHITE, lightenK + 0.005);
      sunInk = DARK;
    } else {
      throw new Error(`${theme.name}: action colour cannot be made accessible`);
    }
  }
  const lightInk = sunInk === WHITE;
  t.sun = sun;
  t['sun-ink'] = sunInk;
  // With white ink both states move away from white; with dark ink both stay
  // light enough (or get lighter) so the label never drops below 4.6:1.
  let hover = lightInk ? mix(sun, '#000000', 0.07) : mix(sun, WHITE, 0.14);
  let pressed = lightInk ? mix(sun, '#000000', 0.16) : mix(sun, WHITE, 0.03);
  let guard = 0;
  while (cr(sunInk, hover) < 4.6 && guard < 60) {
    hover = lightInk ? mix(hover, '#000000', 0.08) : mix(hover, WHITE, 0.2);
    guard += 1;
  }
  guard = 0;
  while (cr(sunInk, pressed) < 4.6 && guard < 60) {
    pressed = lightInk ? mix(pressed, '#000000', 0.08) : mix(pressed, WHITE, 0.2);
    guard += 1;
  }
  t['sun-hover'] = hover;
  t['sun-pressed'] = pressed;
  t['sun-soft'] = mix(sun, WHITE, 0.86);
  let deepK = 0;
  while (deepK <= 1 && cr(mix(sun, '#000000', deepK), t['sun-soft']) < 4.6) deepK += 0.01;
  t['sun-deep'] = mix(sun, '#000000', deepK + 0.01);

  // Canonical primary and accent (kept exact for charts, tints and data marks).
  t.primary = primary;
  t.accent = accent;
  t['primary-ink'] = pickText(primary);
  t['primary-soft'] = mix(primary, WHITE, 0.86);
  let pDeepK = 0;
  while (pDeepK <= 1 && cr(mix(primary, '#000000', pDeepK), t['primary-soft']) < 4.6) pDeepK += 0.01;
  t['primary-deep'] = mix(primary, '#000000', pDeepK + 0.01);
  t['accent-ink'] = pickText(accent);
  t['accent-soft'] = mix(accent, WHITE, 0.84);
  let aDeepK = 0;
  while (aDeepK <= 1 && cr(mix(accent, '#000000', aDeepK), t['accent-soft']) < 4.6) aDeepK += 0.01;
  t['accent-deep'] = mix(accent, '#000000', aDeepK + 0.01);

  // Night surfaces (hero, dial) derived from ink + primary.
  t.night = mix(ink, '#000000', 0.24);
  t['night-raised'] = mix(t.night, primary, 0.14);
  t['night-bright'] = mix(t.night, primary, 0.26);
  t['night-line'] = mix(t.night, primary, 0.42);
  t['on-night'] = mix(WHITE, bg, 0.18);
  const nightBgs = [t.night, t['night-raised'], t['night-bright']];
  let onMutedT = 0;
  for (let x = 0; x <= 0.8; x += 0.005) {
    if (minCr(mix(t['on-night'], t.night, x), nightBgs) >= 4.6) onMutedT = x;
    else if (onMutedT > 0) break;
  }
  let onMuted = mix(t['on-night'], t.night, Math.floor(onMutedT * 100) / 100);
  while (minCr(onMuted, nightBgs) < 4.6) {
    onMutedT -= 0.01;
    onMuted = mix(t['on-night'], t.night, onMutedT);
  }
  t['on-night-muted'] = onMuted;
  let nightAccent = accent;
  if (minCr(nightAccent, nightBgs) < 4.6) {
    for (let k = 0.05; k <= 1; k += 0.02) {
      const candidate = mix(accent, WHITE, k);
      if (minCr(candidate, nightBgs) >= 4.6) {
        nightAccent = candidate;
        break;
      }
    }
  }
  t['on-night-accent'] = nightAccent;
  t['night-glow'] = toRgba(nightAccent, 0.16);
  t['night-glow-cool'] = toRgba(primary, 0.14);
  t['star'] = 'rgba(255, 255, 255, 0.34)';
  t['scrim'] = toRgba(t.night, 0.64);

  // Focus ring: needs 3:1 against every light surface it can sit on.
  let focus = primary;
  if (Math.min(cr(primary, WHITE), cr(primary, t['canvas']), cr(primary, t['surface-soft'])) < 3.1) {
    for (let k = 0.1; k <= 0.9; k += 0.05) {
      const candidate = mix(primary, ink, k);
      if (Math.min(cr(candidate, WHITE), cr(candidate, t['canvas']), cr(candidate, t['surface-soft'])) >= 3.15) {
        focus = candidate;
        break;
      }
    }
  }
  t.focus = focus;
  return t;
}

function verify(theme, t) {
  const checks = [
    ['ink on canvas', t.ink, t.canvas, 7],
    ['ink on surface', t.ink, WHITE, 7],
    ['ink on surface-soft', t.ink, t['surface-soft'], 7],
    ['ink-soft on surface', t['ink-soft'], WHITE, 4.6],
    ['ink-soft on canvas', t['ink-soft'], t.canvas, 4.6],
    ['ink-muted on surface', t['ink-muted'], WHITE, 4.6],
    ['ink-muted on canvas', t['ink-muted'], t.canvas, 4.6],
    ['ink-muted on surface-soft', t['ink-muted'], t['surface-soft'], 4.6],
    ['ink-muted on surface-sunk', t['ink-muted'], t['surface-sunk'], 4.6],
    ['on-night on night', t['on-night'], t.night, 7],
    ['on-night on night-raised', t['on-night'], t['night-raised'], 7],
    ['on-night on night-bright', t['on-night'], t['night-bright'], 7],
    ['on-night-muted on night', t['on-night-muted'], t.night, 4.6],
    ['on-night-muted on night-raised', t['on-night-muted'], t['night-raised'], 4.6],
    ['on-night-muted on night-bright', t['on-night-muted'], t['night-bright'], 4.6],
    ['on-night-accent on night', t['on-night-accent'], t.night, 4.6],
    ['on-night-accent on night-raised', t['on-night-accent'], t['night-raised'], 4.6],
    ['on-night-accent on night-bright', t['on-night-accent'], t['night-bright'], 4.6],
    ['sun-ink on sun', t['sun-ink'], t.sun, 4.6],
    ['sun-ink on sun-hover', t['sun-ink'], t['sun-hover'], 4.6],
    ['sun-ink on sun-pressed', t['sun-ink'], t['sun-pressed'], 4.6],
    ['sun-deep on sun-soft', t['sun-deep'], t['sun-soft'], 4.6],
    ['primary-ink on primary', t['primary-ink'], t.primary, 3],
    ['primary-deep on primary-soft', t['primary-deep'], t['primary-soft'], 4.6],
    ['accent-ink on accent', t['accent-ink'], t.accent, 4.6],
    ['accent-deep on accent-soft', t['accent-deep'], t['accent-soft'], 4.6],
    ['focus on surface', t.focus, WHITE, 3.1],
    ['focus on surface-soft', t.focus, t['surface-soft'], 3.1],
    ['focus on canvas', t.focus, t.canvas, 3.1],
    ['control on surface', t.control, WHITE, 3.1],
    ['control on surface-soft', t.control, t['surface-soft'], 3.1],
    ['control on surface-sunk', t.control, t['surface-sunk'], 3.1],
    ['danger on canvas', '#B4232A', t.canvas, 4.6],
    ['danger-deep on danger-tint', '#8B1A20', '#FDECEC', 4.6],
  ];
  return checks
    .map(([name, fg, bg, min]) => ({ name, ratio: cr(fg, bg), min }))
    .filter((r) => r.ratio < r.min);
}

const tokenOrder = [
  ['--nv-color-canvas', 'canvas'],
  ['--nv-color-canvas-deep', 'canvas-deep'],
  ['--nv-color-surface-soft', 'surface-soft'],
  ['--nv-color-surface-sunk', 'surface-sunk'],
  ['--nv-color-ink', 'ink'],
  ['--nv-color-ink-soft', 'ink-soft'],
  ['--nv-color-ink-muted', 'ink-muted'],
  ['--nv-color-ink-inverse', 'ink-inverse'],
  ['--nv-color-line', 'line'],
  ['--nv-color-line-strong', 'line-strong'],
  ['--nv-color-control', 'control'],
  ['--nv-color-night', 'night'],
  ['--nv-color-night-raised', 'night-raised'],
  ['--nv-color-night-bright', 'night-bright'],
  ['--nv-color-night-line', 'night-line'],
  ['--nv-color-night-glow', 'night-glow'],
  ['--nv-color-night-glow-cool', 'night-glow-cool'],
  ['--nv-color-star', 'star'],
  ['--nv-color-scrim', 'scrim'],
  ['--nv-color-on-night', 'on-night'],
  ['--nv-color-on-night-muted', 'on-night-muted'],
  ['--nv-color-on-night-accent', 'on-night-accent'],
  ['--nv-color-primary', 'primary'],
  ['--nv-color-primary-soft', 'primary-soft'],
  ['--nv-color-primary-deep', 'primary-deep'],
  ['--nv-color-primary-ink', 'primary-ink'],
  ['--nv-color-accent', 'accent'],
  ['--nv-color-accent-soft', 'accent-soft'],
  ['--nv-color-accent-deep', 'accent-deep'],
  ['--nv-color-accent-ink', 'accent-ink'],
  ['--nv-color-sun', 'sun'],
  ['--nv-color-sun-hover', 'sun-hover'],
  ['--nv-color-sun-pressed', 'sun-pressed'],
  ['--nv-color-sun-soft', 'sun-soft'],
  ['--nv-color-sun-ink', 'sun-ink'],
  ['--nv-color-sun-deep', 'sun-deep'],
  ['--nv-color-focus', 'focus'],
];

const out = [];
const report = [];
for (const theme of themes) {
  const t = buildTheme(theme);
  const fails = verify(theme, t);
  if (fails.length) {
    console.error(`${theme.name} FAILED:`, fails.map((f) => `${f.name} ${f.ratio.toFixed(2)} < ${f.min}`).join('; '));
    process.exitCode = 1;
  }
  report.push({
    id: theme.id,
    name: theme.name,
    swatches: [theme.bg, theme.ink, theme.primary, theme.accent],
    sun: t.sun,
    sunInk: t['sun-ink'],
    primaryExact: t.sun.toUpperCase() === theme.primary.toUpperCase(),
    tokens: t,
  });
  out.push(`/* ${theme.name} | background ${theme.bg} | text ${theme.ink} | primary ${theme.primary} | accent ${theme.accent} */`);
  out.push(`[data-theme="${theme.id}"] {`);
  for (const [name, key] of tokenOrder) out.push(`  ${name}: ${t[key]};`);
  out.push(`  --nv-shadow-xs: 0 1px 2px ${toRgba(theme.ink, 0.06)};`);
  out.push(`  --nv-shadow-card: 0 1px 2px ${toRgba(theme.ink, 0.05)}, 0 10px 28px -16px ${toRgba(theme.ink, 0.14)};`);
  out.push(`  --nv-shadow-card-hover: 0 2px 4px ${toRgba(theme.ink, 0.06)}, 0 18px 36px -18px ${toRgba(theme.ink, 0.22)};`);
  out.push(`  --nv-shadow-raised: 0 2px 6px ${toRgba(theme.ink, 0.07)}, 0 20px 44px -20px ${toRgba(theme.ink, 0.26)};`);
  out.push(`  --nv-shadow-dialog: 0 28px 72px -20px ${toRgba(t.night, 0.5)};`);
  out.push(`  --nv-shadow-sun: 0 10px 24px -12px ${toRgba(t.sun, 0.65)};`);
  out.push(`  --nv-shadow-sun-hover: 0 14px 30px -12px ${toRgba(t.sun, 0.8)};`);
  out.push(`  --nv-shadow-sun-glow: 0 0 40px ${toRgba(t['on-night-accent'], 0.3)};`);
  out.push(`  --nv-shadow-focus: 0 0 0 4px ${toRgba(t.focus, 0.22)};`);
  out.push(`  --nv-gradient-sun: linear-gradient(135deg, ${mix(t.sun, WHITE, 0.24)} 0%, ${t.sun} 45%, ${t['sun-hover']} 100%);`);
  out.push(`  --nv-gradient-night: linear-gradient(160deg, ${mix(t.night, theme.primary, 0.12)} 0%, ${t.night} 62%);`);
  out.push('}');
  out.push('');
  if (!fails.length) {
    console.log(
      `${theme.name}: OK — sun ${t.sun} / ${t['sun-ink']} (primary exact: ${t.sun.toUpperCase() === theme.primary.toUpperCase()}), muted ${t['ink-muted']} (${cr(t['ink-muted'], theme.bg).toFixed(2)}), night accent ${t['on-night-accent']} (${cr(t['on-night-accent'], t.night).toFixed(2)})`,
    );
  }
}

const target = path.join(__dirname, 'theme-blocks.css');
fs.writeFileSync(target, out.join('\n'));
fs.writeFileSync(path.join(__dirname, 'themes.json'), JSON.stringify(report, null, 2));
console.log('wrote', target);
