import { useId, useRef, useState } from 'react';
import { Palette, Check, RefreshCw } from 'lucide-react';
import { THEMES } from '../../lib/constants';
import { Dialog } from '../ui/Dialog';
import { usePlanner } from '../../context/PlannerContext';
import { useToast } from '../../context/ToastContext';

// Palette definitions matching the requested cheatsheet image
const PALETTES = [
  {
    id: 'calm-trust',
    name: '01 Calm Trust',
    category: 'Business · SaaS · Finance',
    colors: ['#0B3C5D', '#328CC1', '#D9B310', '#F4F6F8'],
    tokens: {
      canvas: '#f1f3ee',
      canvasDeep: '#e6eae2',
      surface: '#ffffff',
      surfaceSoft: '#f7f8f4',
      surfaceSunk: '#edf0ea',
      ink: '#0B3C5D',
      inkSoft: '#328CC1',
      inkMuted: '#5c6878',
      line: '#dce2da',
      lineStrong: '#b7c0b8',
      control: '#328CC1',
      sun: '#D9B310',
      sunHover: '#e5be15',
      sunPressed: '#c29f0e',
      sunSoft: '#fdf8e2',
      sunInk: '#111b2b',
      water: '#328CC1',
      waterDeep: '#0B3C5D',
      waterTint: '#e8f2f8',
      waterBright: '#52a4db',
      leaf: '#1b9565',
      leafDeep: '#0d6342',
      leafTint: '#e6f5ee',
      leafBright: '#4acb92',
      coral: '#D9B310',
      coralDeep: '#9c7e0b',
      coralTint: '#fefae6',
      coralBright: '#f1cf38',
      night: '#0B3C5D',
      nightRaised: '#124d78',
      nightBright: '#1a5f94',
      nightLine: '#2775b0',
      onNight: '#F4F6F8',
      onNightMuted: '#a9b5c9',
    }
  },
  {
    id: 'fresh-wellness',
    name: '02 Fresh Wellness',
    category: 'Health · Organic · Eco',
    colors: ['#1B4332', '#52B788', '#D8F3DC', '#F9C74F'],
    tokens: {
      canvas: '#f3f7f4',
      canvasDeep: '#e4efe7',
      surface: '#ffffff',
      surfaceSoft: '#f7faf7',
      surfaceSunk: '#ebf2ed',
      ink: '#1B4332',
      inkSoft: '#2d6a4f',
      inkMuted: '#52796f',
      line: '#d8e6db',
      lineStrong: '#b7d0bc',
      control: '#52B788',
      sun: '#F9C74F',
      sunHover: '#fbd36b',
      sunPressed: '#f7b731',
      sunSoft: '#fef8e7',
      sunInk: '#1B4332',
      water: '#2d6a4f',
      waterDeep: '#1b4332',
      waterTint: '#e8f4ed',
      waterBright: '#52b788',
      leaf: '#52B788',
      leafDeep: '#1b4332',
      leafTint: '#d8f3dc',
      leafBright: '#74c69d',
      coral: '#e07a5f',
      coralDeep: '#9d3a20',
      coralTint: '#fdf2ef',
      coralBright: '#e79e88',
      night: '#1B4332',
      nightRaised: '#2d6a4f',
      nightBright: '#40916c',
      nightLine: '#52b788',
      onNight: '#D8F3DC',
      onNightMuted: '#95d5b2',
    }
  },
  {
    id: 'bold-creative',
    name: '03 Bold Creative',
    category: 'Portfolio · Agency · Apps',
    colors: ['#1A1A2E', '#6C4AB6', '#FF6B6B', '#FFF4E6'],
    tokens: {
      canvas: '#f4f4f8',
      canvasDeep: '#e8e8f2',
      surface: '#ffffff',
      surfaceSoft: '#f8f8fc',
      surfaceSunk: '#ededf5',
      ink: '#1A1A2E',
      inkSoft: '#6C4AB6',
      inkMuted: '#68688a',
      line: '#dcdce8',
      lineStrong: '#b8b8d0',
      control: '#6C4AB6',
      sun: '#FF6B6B',
      sunHover: '#ff8585',
      sunPressed: '#f55252',
      sunSoft: '#ffe8e8',
      sunInk: '#1A1A2E',
      water: '#6C4AB6',
      waterDeep: '#3c2578',
      waterTint: '#f0ebfc',
      waterBright: '#9b7fd9',
      leaf: '#1b9565',
      leafDeep: '#0d6342',
      leafTint: '#e6f5ee',
      leafBright: '#4acb92',
      coral: '#FF6B6B',
      coralDeep: '#c73e3e',
      coralTint: '#ffe8e8',
      coralBright: '#ff8585',
      night: '#1A1A2E',
      nightRaised: '#292945',
      nightBright: '#3d3d66',
      nightLine: '#57578f',
      onNight: '#FFF4E6',
      onNightMuted: '#c4c4d6',
    }
  },
  {
    id: 'warm-lifestyle',
    name: '04 Warm Lifestyle',
    category: 'Food · Cafe · Boutique',
    colors: ['#3E2C23', '#C8553D', '#F4B393', '#FFF1E6'],
    tokens: {
      canvas: '#fbf7f4',
      canvasDeep: '#f2eae3',
      surface: '#ffffff',
      surfaceSoft: '#fcfaf8',
      surfaceSunk: '#f4ede6',
      ink: '#3E2C23',
      inkSoft: '#C8553D',
      inkMuted: '#7a6358',
      line: '#e6d8ce',
      lineStrong: '#c9b5a8',
      control: '#C8553D',
      sun: '#F4B393',
      sunHover: '#f7c5ac',
      sunPressed: '#f09a70',
      sunSoft: '#fdf4f0',
      sunInk: '#3E2C23',
      water: '#C8553D',
      waterDeep: '#8a3321',
      waterTint: '#fbf0ed',
      waterBright: '#e07a63',
      leaf: '#52b788',
      leafDeep: '#1b4332',
      leafTint: '#e8f4ed',
      leafBright: '#74c69d',
      coral: '#C8553D',
      coralDeep: '#8a3321',
      coralTint: '#fbf0ed',
      coralBright: '#e07a63',
      night: '#3E2C23',
      nightRaised: '#5c4135',
      nightBright: '#7a5747',
      nightLine: '#9e735e',
      onNight: '#FFF1E6',
      onNightMuted: '#d9c4b8',
    }
  },
  {
    id: 'clean-minimal',
    name: '05 Clean Minimal',
    category: 'Blog · Docs · Startup',
    colors: ['#222222', '#6B7280', '#E5E7EB', '#2563EB'],
    tokens: {
      canvas: '#f4f5f7',
      canvasDeep: '#e5e7eb',
      surface: '#ffffff',
      surfaceSoft: '#f9fafb',
      surfaceSunk: '#f1f3f5',
      ink: '#222222',
      inkSoft: '#4b5563',
      inkMuted: '#6b7280',
      line: '#e2e8f0',
      lineStrong: '#cbd5e1',
      control: '#6b7280',
      sun: '#2563EB',
      sunHover: '#3b82f6',
      sunPressed: '#1d4ed8',
      sunSoft: '#eff6ff',
      sunInk: '#ffffff',
      water: '#2563EB',
      waterDeep: '#1e40af',
      waterTint: '#eff6ff',
      waterBright: '#3b82f6',
      leaf: '#16a34a',
      leafDeep: '#166534',
      leafTint: '#f0fdf4',
      leafBright: '#22c55e',
      coral: '#dc2626',
      coralDeep: '#991b1b',
      coralTint: '#fef2f2',
      coralBright: '#ef4444',
      night: '#111827',
      nightRaised: '#1f2937',
      nightBright: '#374151',
      nightLine: '#4b5563',
      onNight: '#F9FAFB',
      onNightMuted: '#9ca3af',
    }
  }
];

export function ThemeCustomizerDialog({ onClose }) {
  const { state, updateSettings } = usePlanner();
  const { notify } = useToast();
  const currentThemeId = state.theme || 'fresh-wellness';
  const [selectedTheme, setSelectedTheme] = useState(currentThemeId);
  const [customColors, setCustomColors] = useState(() => {
    const found = PALETTES.find(p => p.id === currentThemeId) || PALETTES[1];
    return {
      color1: found.colors[0],
      color2: found.colors[1],
      color3: found.colors[2],
      color4: found.colors[3],
    };
  });

  const handleSelectPalette = (palette) => {
    setSelectedTheme(palette.id);
    setCustomColors({
      color1: palette.colors[0],
      color2: palette.colors[1],
      color3: palette.colors[2],
      color4: palette.colors[3],
    });
  };

  const applyTheme = () => {
    // Update theme in state / document
    const root = document.documentElement;
    root.setAttribute('data-theme', selectedTheme);

    // Apply custom overrides to css variables
    root.style.setProperty('--nv-color-ink', customColors.color1);
    root.style.setProperty('--nv-color-sun', customColors.color3);
    root.style.setProperty('--nv-color-water', customColors.color2);
    root.style.setProperty('--nv-color-surface-soft', customColors.color4);

    updateSettings({ theme: selectedTheme, customColors });
    notify('Color palette updated and applied!');
    onClose();
  };

  return (
    <Dialog
      title="Color Palette Customizer"
      description="Click any color palette from the design cheat sheet below to apply it instantly, or customize individual swatches."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={applyTheme}>
            Apply Palette
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PALETTES.map((palette) => {
            const isSelected = selectedTheme === palette.id;
            return (
              <div
                key={palette.id}
                onClick={() => handleSelectPalette(palette)}
                className={`cursor-pointer rounded-panel border p-4 transition-all ${
                  isSelected ? 'border-ink bg-surface-soft shadow-raised' : 'border-line bg-surface hover:border-control'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-ink">{palette.name}</span>
                  {isSelected ? <Check className="icon text-ink" /> : null}
                </div>
                <p className="text-xs text-ink-muted mt-0.5">{palette.category}</p>
                <div className="mt-3 flex h-8 w-full overflow-hidden rounded-control border border-line">
                  {palette.colors.map((hex, idx) => (
                    <div key={idx} className="h-full flex-1" style={{ backgroundColor: hex }} title={hex} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-line pt-4">
          <h3 className="font-display text-sm font-bold text-ink mb-3">Fine-tune Active Swatches</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="field">
              <label className="field__label">Primary Ink</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customColors.color1}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color1: e.target.value }))}
                  className="h-10 w-12 rounded cursor-pointer border border-line p-1 bg-surface"
                />
                <input
                  type="text"
                  value={customColors.color1}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color1: e.target.value }))}
                  className="field__control text-xs"
                />
              </div>
            </div>
            <div className="field">
              <label className="field__label">Secondary</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customColors.color2}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color2: e.target.value }))}
                  className="h-10 w-12 rounded cursor-pointer border border-line p-1 bg-surface"
                />
                <input
                  type="text"
                  value={customColors.color2}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color2: e.target.value }))}
                  className="field__control text-xs"
                />
              </div>
            </div>
            <div className="field">
              <label className="field__label">Accent / Sun</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customColors.color3}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color3: e.target.value }))}
                  className="h-10 w-12 rounded cursor-pointer border border-line p-1 bg-surface"
                />
                <input
                  type="text"
                  value={customColors.color3}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color3: e.target.value }))}
                  className="field__control text-xs"
                />
              </div>
            </div>
            <div className="field">
              <label className="field__label">Surface Soft</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={customColors.color4}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color4: e.target.value }))}
                  className="h-10 w-12 rounded cursor-pointer border border-line p-1 bg-surface"
                />
                <input
                  type="text"
                  value={customColors.color4}
                  onChange={(e) => setCustomColors(prev => ({ ...prev, color4: e.target.value }))}
                  className="field__control text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
