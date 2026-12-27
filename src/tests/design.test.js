import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = fileURLToPath(new URL('../', import.meta.url));
const rootDir = path.resolve(srcDir, '..');
const tokensCss = readFileSync(path.join(srcDir, 'design', 'tokens.css'), 'utf8');
const kitCss = readFileSync(path.join(srcDir, 'design', 'kit.css'), 'utf8');

function walk(dir, extensions) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...walk(full, extensions));
    } else if (extensions.some((extension) => entry.endsWith(extension))) {
      files.push(full);
    }
  }
  return files;
}

function parseHexTokens(css) {
  const tokens = {};
  for (const match of css.matchAll(/(--nv-color-[a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[match[1]] = match[2].toLowerCase();
  }
  return tokens;
}

function relativeLuminance(hex) {
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const tokens = parseHexTokens(tokensCss);

describe('design tokens', () => {
  it('exposes the full palette, type, space, radius, motion and layout scales', () => {
    const required = [
      '--nv-color-canvas',
      '--nv-color-surface',
      '--nv-color-ink',
      '--nv-color-ink-muted',
      '--nv-color-night',
      '--nv-color-on-night',
      '--nv-color-sun',
      '--nv-color-sun-ink',
      '--nv-color-water',
      '--nv-color-leaf',
      '--nv-color-coral',
      '--nv-color-energy',
      '--nv-color-iris',
      '--nv-color-rose',
      '--nv-color-danger',
      '--nv-color-focus',
      '--nv-font-display',
      '--nv-font-body',
      '--nv-radius-panel',
      '--nv-radius-control',
      '--nv-radius-pill',
      '--nv-duration-fast',
      '--nv-ease-out',
      '--nv-control-h',
      '--nv-z-dialog',
      '--nv-dialog-md',
      '--nv-content-max',
    ];
    for (const token of required) {
      expect(tokensCss, `missing token ${token}`).toContain(`${token}:`);
    }
  });

  it('keeps the brand palette and font families locked to the intended values', () => {
    expect(tokens['--nv-color-canvas']).toBe('#f1f3ee');
    expect(tokens['--nv-color-ink']).toBe('#111b2b');
    expect(tokens['--nv-color-night']).toBe('#0f1829');
    expect(tokens['--nv-color-sun']).toBe('#ffc83d');
    expect(tokens['--nv-color-danger']).toBe('#b4232a');
    expect(tokensCss).toContain('"Bricolage Grotesque"');
    expect(tokensCss).toContain('"DM Sans"');
    expect(tokensCss).toContain('/fonts/bricolage-grotesque-latin-wght.woff2');
    expect(tokensCss).toContain('/fonts/dm-sans-latin-wght.woff2');
  });

  it('meets WCAG AA contrast for text pairs and 3:1 for control borders and icons', () => {
    const textPairs = [
      ['--nv-color-ink', '--nv-color-canvas'],
      ['--nv-color-ink', '--nv-color-surface'],
      ['--nv-color-ink', '--nv-color-surface-soft'],
      ['--nv-color-ink-soft', '--nv-color-surface'],
      ['--nv-color-ink-soft', '--nv-color-canvas'],
      ['--nv-color-ink-muted', '--nv-color-surface'],
      ['--nv-color-ink-muted', '--nv-color-canvas'],
      ['--nv-color-ink-muted', '--nv-color-surface-soft'],
      ['--nv-color-on-night', '--nv-color-night'],
      ['--nv-color-on-night', '--nv-color-night-raised'],
      ['--nv-color-on-night-muted', '--nv-color-night'],
      ['--nv-color-on-night-muted', '--nv-color-night-raised'],
      ['--nv-color-sun-ink', '--nv-color-sun'],
      ['--nv-color-sun-ink', '--nv-color-sun-hover'],
      ['--nv-color-sun-ink', '--nv-color-sun-pressed'],
      ['--nv-color-sun-ink', '--nv-color-sun-soft'],
      ['--nv-color-water-deep', '--nv-color-water-tint'],
      ['--nv-color-leaf-deep', '--nv-color-leaf-tint'],
      ['--nv-color-coral-deep', '--nv-color-coral-tint'],
      ['--nv-color-energy-deep', '--nv-color-energy-tint'],
      ['--nv-color-iris-deep', '--nv-color-iris-tint'],
      ['--nv-color-rose-deep', '--nv-color-rose-tint'],
      ['--nv-color-danger', '--nv-color-surface'],
      ['--nv-color-danger-deep', '--nv-color-danger-tint'],
      ['--nv-color-white', '--nv-color-energy-deep'],
      ['--nv-color-white', '--nv-color-iris-deep'],
    ];

    for (const [foreground, background] of textPairs) {
      expect(tokens[foreground], `missing ${foreground}`).toBeDefined();
      expect(tokens[background], `missing ${background}`).toBeDefined();
      const ratio = contrast(tokens[foreground], tokens[background]);
      expect(ratio, `${foreground} on ${background} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
    }

    const graphicsPairs = [
      ['--nv-color-control', '--nv-color-surface'],
      ['--nv-color-white', '--nv-color-leaf'],
      ['--nv-color-white', '--nv-color-water'],
    ];
    for (const [foreground, background] of graphicsPairs) {
      const ratio = contrast(tokens[foreground], tokens[background]);
      expect(ratio, `${foreground} on ${background} is ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('component kit discipline', () => {
  it('uses no raw colour literals; colour comes only from tokens', () => {
    expect(kitCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(kitCss).not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\(/);
  });

  it('resolves every token it references without a fallback', () => {
    const defined = new Set(
      [...tokensCss.matchAll(/(--nv-[a-z0-9-]+)\s*:/g)].map((match) => match[1]),
    );
    const unresolved = [];
    for (const match of kitCss.matchAll(/var\(\s*(--nv-[a-z0-9-]+)\s*([,)])/g)) {
      const [, name, nextCharacter] = match;
      if (nextCharacter === ')' && !defined.has(name)) unresolved.push(name);
    }
    expect(unresolved).toEqual([]);
  });

  it('ships the core primitives the screens rely on', () => {
    const selectors = [
      '.skip-link',
      '.sr-only',
      '.icon',
      '.icon-tile',
      '.brand',
      '.btn',
      '.btn--primary',
      '.btn--secondary',
      '.btn--on-night',
      '.btn--danger',
      '.btn--quiet',
      '.btn--danger-quiet',
      '.link',
      '.card',
      '.tag',
      '.field__control',
      '.stepper',
      '.rating-option',
      '.choice-chip',
      '.progress',
      '.nav-link',
      '.bottom-nav',
      '.dialog',
      '.toast-region',
      '.notice',
      '.page-enter',
      '.hero',
      '.dial',
      '.signal',
      '.quick-link',
      '.day-column',
      '.day-column--today',
      '.task-row',
      '.task-check',
      '.task-add',
      '.workout-day',
      '.reading-input',
      '.glass-button',
      '.breath-orb',
      '.idea-card',
      '.empty-state',
      '.device-badge',
      '.app-header',
    ];
    for (const selector of selectors) {
      expect(kitCss, `missing selector ${selector}`).toContain(selector);
    }
  });

  it('keeps the 44px minimum touch target and reduced-motion rules in place', () => {
    expect(tokensCss).toMatch(/--nv-control-h:\s*44px;/);
    expect(kitCss).toContain('@media (pointer: coarse)');
    expect(kitCss).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('source discipline', () => {
  it('has no raw colour literals in components, pages, contexts, hooks or libraries', () => {
    const files = walk(srcDir, ['.js', '.jsx']).filter(
      (file) => !file.includes(`${path.sep}tests${path.sep}`),
    );
    const offenders = [];
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?\b/g)) {
        offenders.push(`${path.relative(rootDir, file)}: ${match[0]}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('locks the Vercel SPA rewrite and local font assets', () => {
    const vercel = JSON.parse(readFileSync(path.join(rootDir, 'vercel.json'), 'utf8'));
    expect(vercel.framework).toBe('vite');
    expect(vercel.rewrites).toEqual([{ source: '/(.*)', destination: '/index.html' }]);

    const html = readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    expect(html).toContain('Nova – Personal Life Planner');
    expect(html).toContain('/fonts/bricolage-grotesque-latin-wght.woff2');
    expect(html).toContain('/fonts/dm-sans-latin-wght.woff2');

    const fonts = readdirSync(path.join(rootDir, 'public', 'fonts'));
    expect(fonts).toContain('bricolage-grotesque-latin-wght.woff2');
    expect(fonts).toContain('dm-sans-latin-wght.woff2');
  });
});
