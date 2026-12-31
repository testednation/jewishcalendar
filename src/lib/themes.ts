import React from 'react';

export type ThemeCategory =
  | 'traditional'
  | 'minimalist'
  | 'seasonal'
  | 'high-contrast'
  | 'dark'
  | 'custom';

export interface ThemeTokens {
  background: string;
  card: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  primary: string;
  primaryForeground: string;
  accent: string;
  accentForeground: string;
  secondary: string;
  secondaryForeground: string;
  chabad: string;
  candle: string;
  ring: string;
  font?: 'sans' | 'serif';
  gridStrokeWidth?: '1px' | '1.5px' | '2px';
}

export interface CalendarTheme {
  id: string;
  name: string;
  category: ThemeCategory;
  badgeLabel?: string;
  description?: string;
  custom?: boolean;
  tokens: ThemeTokens;
}

export interface CustomThemeDraft {
  id: string;
  name: string;
  paper: string;
  card: string;
  accent: string;
  chabad: string;
  candle: string;
  font: 'sans' | 'serif';
}

export type CellColorSchemeId =
  | 'uniform'
  | 'checker-subtle'
  | 'checker-gold'
  | 'checker-sapphire'
  | 'checker-sage'
  | 'checker-rose'
  | 'checker-slate'
  | 'stripe-rows'
  | 'stripe-cols'
  | 'weekday-spectrum'
  | 'shabbat-framed'
  | 'custom-cells';

export type CellPatternType = 'checker' | 'rows' | 'columns';

export interface CellColorSchemePreset {
  id: CellColorSchemeId;
  name: string;
  description: string;
  pattern: CellPatternType | 'uniform' | 'spectrum' | 'shabbat';
  /** Representative light-mode colors for UI swatch preview & light themes */
  cellA: string;
  cellB: string;
  divider: string;
  /** Optional 7-day palette for weekday-spectrum */
  weekdayColors?: [string, string, string, string, string, string, string];
  /** Optional Shabbat/Erev accent colors */
  erevShabbatColor?: string;
  shabbatColor?: string;
}

export const CELL_COLOR_SCHEMES: CellColorSchemePreset[] = [
  {
    id: 'uniform',
    name: 'Uniform Theme',
    description: 'Classic single-color cells using your active theme surface',
    pattern: 'uniform',
    cellA: '#ffffff',
    cellB: '#ffffff',
    divider: '#d4d4d8',
  },
  {
    id: 'checker-subtle',
    name: 'Theme Checker',
    description: 'Gentle alternating tint between neighboring cells derived from your theme',
    pattern: 'checker',
    cellA: '#ffffff',
    cellB: '#f4f6fb',
    divider: '#cbd5e1',
  },
  {
    id: 'checker-gold',
    name: 'Gold & Ivory',
    description: 'Warm ivory and parchment checkerboard with antique brass dividers',
    pattern: 'checker',
    cellA: '#fffdf7',
    cellB: '#f7efe0',
    divider: '#c5a059',
  },
  {
    id: 'checker-sapphire',
    name: 'Sapphire & Mist',
    description: 'Crisp white and sky-mist checkerboard with royal sapphire grid lines',
    pattern: 'checker',
    cellA: '#ffffff',
    cellB: '#eef4ff',
    divider: '#6b8cd6',
  },
  {
    id: 'checker-sage',
    name: 'Sage & Cream',
    description: 'Botanical soft sage and warm cream checkerboard with olive dividers',
    pattern: 'checker',
    cellA: '#fdfcf8',
    cellB: '#edf4ee',
    divider: '#6f9678',
  },
  {
    id: 'checker-rose',
    name: 'Rose & Pearl',
    description: 'Soft rose-blush and pearl checkerboard with burgundy wine dividers',
    pattern: 'checker',
    cellA: '#fffdfd',
    cellB: '#fbf0f2',
    divider: '#b86b7a',
  },
  {
    id: 'checker-slate',
    name: 'Slate Contrast',
    description: 'High-legibility alabaster and cool stone alternating cells with charcoal lines',
    pattern: 'checker',
    cellA: '#ffffff',
    cellB: '#f1f5f9',
    divider: '#475569',
  },
  {
    id: 'stripe-rows',
    name: 'Week Stripes',
    description: 'Alternating tint between consecutive week rows for effortless scanning',
    pattern: 'rows',
    cellA: '#ffffff',
    cellB: '#f4f6fa',
    divider: '#94a3b8',
  },
  {
    id: 'stripe-cols',
    name: 'Day Columns',
    description: 'Alternating vertical weekday columns with distinct Shabbat framing',
    pattern: 'columns',
    cellA: '#ffffff',
    cellB: '#f3f5f9',
    divider: '#94a3b8',
  },
  {
    id: 'weekday-spectrum',
    name: '7-Day Spectrum',
    description: 'Distinct gentle pastel hue for each day from Sunday through Shabbat',
    pattern: 'spectrum',
    cellA: '#fff7ed',
    cellB: '#eff6ff',
    divider: '#94a3b8',
    weekdayColors: [
      '#fff8f1', // Sun
      '#fefce8', // Mon
      '#f0fdf4', // Tue
      '#ecfeff', // Wed
      '#eff6ff', // Thu
      '#faf5ff', // Fri
      '#fdf4e3', // Sat
    ],
  },
  {
    id: 'shabbat-framed',
    name: 'Shabbat Framed',
    description: 'Clean white weekdays with warm sunlit Erev Shabbat & Shabbat columns',
    pattern: 'shabbat',
    cellA: '#ffffff',
    cellB: '#fdf6e7',
    divider: '#b08948',
    erevShabbatColor: '#fffaf0',
    shabbatColor: '#f7ebd2',
  },
  {
    id: 'custom-cells',
    name: 'Custom Cell Colors',
    description: 'Choose your own Cell A, Cell B, pattern, and divider line color',
    pattern: 'checker',
    cellA: '#ffffff',
    cellB: '#eef2ff',
    divider: '#3b82f6',
  },
];

export interface PaletteOverrides {
  primary?: string;
  chabad?: string;
  candle?: string;
  paper?: string;
  font?: 'sans' | 'serif';
  highContrastBorders?: boolean;
  printInkSaver?: boolean;
  cellColorScheme?: CellColorSchemeId;
  cellDividerColor?: string;
  cellDividerWidth?: '1px' | '1.5px' | '2px';
  cellPrimaryColor?: string;
  cellAltColor?: string;
  cellPattern?: CellPatternType;
}

export interface PrimaryPalettePreset {
  id: string;
  name: string;
  primary: string;
  chabad: string;
  candle: string;
}

export const PRIMARY_PALETTE_PRESETS: PrimaryPalettePreset[] = [
  {
    id: 'royal-sapphire',
    name: 'Royal Sapphire',
    primary: '#2447b4',
    chabad: '#9a6a12',
    candle: '#b0671a',
  },
  {
    id: 'kiddush-burgundy',
    name: 'Kiddush Wine',
    primary: '#8e2f43',
    chabad: '#9a6a12',
    candle: '#b55419',
  },
  {
    id: 'jerusalem-gold',
    name: 'Jerusalem Gold',
    primary: '#8a5a10',
    chabad: '#5c3d08',
    candle: '#b45309',
  },
  {
    id: 'etrog-emerald',
    name: 'Etrog Emerald',
    primary: '#1f6347',
    chabad: '#8f6211',
    candle: '#b05a17',
  },
  {
    id: 'minimal-charcoal',
    name: 'Archival Ink',
    primary: '#18181b',
    chabad: '#52525b',
    candle: '#71717a',
  },
  {
    id: 'high-contrast-cobalt',
    name: 'Bold Cobalt',
    primary: '#0028a8',
    chabad: '#7c2d12',
    candle: '#9a3412',
  },
  {
    id: 'techelet-teal',
    name: 'Techelet Teal',
    primary: '#0d6e8a',
    chabad: '#8f6211',
    candle: '#b45309',
  },
  {
    id: 'pomegranate-crimson',
    name: 'Pomegranate',
    primary: '#991b1b',
    chabad: '#92400e',
    candle: '#b45309',
  },
  {
    id: 'tzfat-indigo',
    name: 'Tzfat Indigo',
    primary: '#3730a3',
    chabad: '#9a6a12',
    candle: '#c2410c',
  },
  {
    id: 'galilee-olive',
    name: 'Galilee Olive',
    primary: '#3f6212',
    chabad: '#854d0e',
    candle: '#b45309',
  },
  {
    id: 'desert-terracotta',
    name: 'Terracotta',
    primary: '#9a3412',
    chabad: '#1e3a8a',
    candle: '#b45309',
  },
  {
    id: 'royal-plum',
    name: 'Malkhut Plum',
    primary: '#6b21a8',
    chabad: '#a16207',
    candle: '#c2410c',
  },
  {
    id: 'red-sea-coral',
    name: 'Eilat Coral',
    primary: '#be123c',
    chabad: '#0e7490',
    candle: '#ea580c',
  },
  {
    id: 'sinai-copper',
    name: 'Sinai Copper',
    primary: '#7c2d12',
    chabad: '#0f766e',
    candle: '#d97706',
  },
  {
    id: 'menorah-bronze',
    name: 'Menorah Bronze',
    primary: '#713f12',
    chabad: '#1d4ed8',
    candle: '#c2410c',
  },
  {
    id: 'carmel-cypress',
    name: 'Carmel Cypress',
    primary: '#115e59',
    chabad: '#92400e',
    candle: '#b45309',
  },
];

function hexToRgb(hex: string): [number, number, number] {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixColors(hexA: string, hexB: string, ratio: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  return rgbToHex(r1 + (r2 - r1) * ratio, g1 + (g2 - g1) * ratio, b1 + (b2 - b1) * ratio);
}

function getLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const BUILTIN_THEMES: CalendarTheme[] = [
  // =========================================================================
  // TRADITIONAL THEMES (8)
  // =========================================================================
  {
    id: 'sapphire',
    name: 'Sapphire Heritage',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Classic royal blue with Jerusalem gold and serif headings — the classic communal luach.',
    tokens: {
      background: '#f7f9fd',
      card: '#ffffff',
      foreground: '#1b2333',
      muted: '#edf1f9',
      mutedForeground: '#57657e',
      border: '#dbe3f0',
      primary: '#2447b4',
      primaryForeground: '#f4f7ff',
      accent: '#e8eefb',
      accentForeground: '#222c4a',
      secondary: '#f0f3fb',
      secondaryForeground: '#2c3554',
      chabad: '#9a6a12',
      candle: '#b0671a',
      ring: '#4a6fe0',
      font: 'serif',
    },
  },
  {
    id: 'ivory',
    name: 'Ivory Parchment',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Warm klaf parchment with olive-sage and antique gold — timeless synagogue aesthetic.',
    tokens: {
      background: '#f7f2e7',
      card: '#fffdf6',
      foreground: '#33291c',
      muted: '#efe8d6',
      mutedForeground: '#786951',
      border: '#dfd2b5',
      primary: '#4d6143',
      primaryForeground: '#f4f8ef',
      accent: '#eee5d0',
      accentForeground: '#3a3321',
      secondary: '#f2ecdc',
      secondaryForeground: '#453d2b',
      chabad: '#9a6a12',
      candle: '#b0671a',
      ring: '#6b7f5d',
      font: 'serif',
    },
  },
  {
    id: 'burgundy',
    name: 'Burgundy Kiddush',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Deep Kiddush wine and warm brass on soft cream paper.',
    tokens: {
      background: '#faf6f3',
      card: '#fffdfb',
      foreground: '#2a2025',
      muted: '#f2eae8',
      mutedForeground: '#7b6870',
      border: '#e5d5d2',
      primary: '#8e2f43',
      primaryForeground: '#fdf2f4',
      accent: '#f2e7e5',
      accentForeground: '#3b262d',
      secondary: '#f5edeb',
      secondaryForeground: '#483039',
      chabad: '#9a6a12',
      candle: '#b0671a',
      ring: '#a85063',
      font: 'serif',
    },
  },
  {
    id: 'jerusalem-stone',
    name: 'Jerusalem Stone',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Golden limestone hues with warm copper-amber and deep Judean slate.',
    tokens: {
      background: '#f8f4ec',
      card: '#fffcf7',
      foreground: '#2c251d',
      muted: '#efe8da',
      mutedForeground: '#6e6150',
      border: '#e2d6c1',
      primary: '#8a5219',
      primaryForeground: '#fffaf2',
      accent: '#f0e7d5',
      accentForeground: '#362c20',
      secondary: '#f3ece0',
      secondaryForeground: '#3e3326',
      chabad: '#1e4682',
      candle: '#b45309',
      ring: '#a66826',
      font: 'serif',
    },
  },
  {
    id: 'techelet-crown',
    name: 'Techelet & Crown Gold',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Ancient ritual sea-blue techelet with gilded crown gold on warm archival cream.',
    tokens: {
      background: '#f8f7f2',
      card: '#fffefa',
      foreground: '#182832',
      muted: '#ecebe2',
      mutedForeground: '#536773',
      border: '#d8d7c8',
      primary: '#0b5578',
      primaryForeground: '#f2fafe',
      accent: '#e3eff5',
      accentForeground: '#143342',
      secondary: '#f1f0e8',
      secondaryForeground: '#243a47',
      chabad: '#a16207',
      candle: '#b45309',
      ring: '#0284c7',
      font: 'serif',
    },
  },
  {
    id: 'vilna-classic',
    name: 'Vilna Shas Press',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Inspired by classic Vilna Talmud volumes with warm rag paper, sepia ink, and rubric red.',
    tokens: {
      background: '#f4ecdc',
      card: '#fcf8ef',
      foreground: '#2b1d12',
      muted: '#eae0cb',
      mutedForeground: '#6e5744',
      border: '#d6c6a9',
      primary: '#7f1d1d',
      primaryForeground: '#fef2f2',
      accent: '#ece0c8',
      accentForeground: '#362214',
      secondary: '#efe5d2',
      secondaryForeground: '#3f2919',
      chabad: '#78350f',
      candle: '#9a3412',
      ring: '#991b1b',
      font: 'serif',
    },
  },
  {
    id: 'pomegranate-honey',
    name: 'Pomegranate & Honey',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Festive Tishrei palette of deep pomegranate ruby and golden honey on warm silk paper.',
    tokens: {
      background: '#fdf8f5',
      card: '#ffffff',
      foreground: '#2d181c',
      muted: '#f6ebe7',
      mutedForeground: '#78565d',
      border: '#ead6d0',
      primary: '#9f1239',
      primaryForeground: '#fff1f2',
      accent: '#fce7eb',
      accentForeground: '#4c0519',
      secondary: '#f8efec',
      secondaryForeground: '#451a23',
      chabad: '#b45309',
      candle: '#c2410c',
      ring: '#be123c',
      font: 'serif',
    },
  },
  {
    id: 'eastern-parkway',
    name: '770 Brownstone',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Warm Crown Heights terracotta brick paired with royal sapphire and brass.',
    tokens: {
      background: '#faf6f0',
      card: '#fffdfa',
      foreground: '#291d17',
      muted: '#f1e9de',
      mutedForeground: '#6e594d',
      border: '#e2d5c4',
      primary: '#85321b',
      primaryForeground: '#fff7f5',
      accent: '#f3e5dc',
      accentForeground: '#3b2119',
      secondary: '#f5ede3',
      secondaryForeground: '#42281e',
      chabad: '#1d4ed8',
      candle: '#b45309',
      ring: '#9a3412',
      font: 'serif',
    },
  },
  {
    id: 'kotel-limestone',
    name: 'Kotel Jerusalem Stone',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Sunlit Western Wall limestone parchment with ancient ochre gold and biblical navy.',
    tokens: {
      background: '#fbf8f0',
      card: '#fffdfa',
      foreground: '#231d15',
      muted: '#f2ece0',
      mutedForeground: '#6e5e4d',
      border: '#e4d8c3',
      primary: '#1a365d',
      primaryForeground: '#f7fafc',
      accent: '#f5ecd9',
      accentForeground: '#2d2417',
      secondary: '#f7f1e6',
      secondaryForeground: '#382e21',
      chabad: '#b47818',
      candle: '#b0671a',
      ring: '#b47818',
      font: 'serif',
    },
  },
  {
    id: 'shabbat-silver',
    name: 'Crown Shabbat Silver',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Lustrous sterling silver canvas with royal imperial blue and warm candle flame.',
    tokens: {
      background: '#f4f6fa',
      card: '#ffffff',
      foreground: '#1e293b',
      muted: '#e9edf5',
      mutedForeground: '#64748b',
      border: '#cbd5e1',
      primary: '#1e3a8a',
      primaryForeground: '#eff6ff',
      accent: '#e0e7ff',
      accentForeground: '#1e1b4b',
      secondary: '#edf2f7',
      secondaryForeground: '#334155',
      chabad: '#9a6a12',
      candle: '#b45309',
      ring: '#3b82f6',
      font: 'serif',
    },
  },
  {
    id: 'moroccan-hilula',
    name: 'Moroccan Hilula & Tile',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Warm Fez zellij mosaic palette with Mediterranean royal cobalt and rich saffron.',
    tokens: {
      background: '#fff9f2',
      card: '#ffffff',
      foreground: '#291e14',
      muted: '#fbf0e4',
      mutedForeground: '#7a5a3d',
      border: '#eed8c2',
      primary: '#1d4ed8',
      primaryForeground: '#eff6ff',
      accent: '#fef3c7',
      accentForeground: '#451a03',
      secondary: '#faece0',
      secondaryForeground: '#3b2514',
      chabad: '#b45309',
      candle: '#c2410c',
      ring: '#1d4ed8',
      font: 'serif',
    },
  },
  {
    id: 'rashi-parchment',
    name: 'Ashkenaz Rashi Script',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Antiquarian Beit Midrash book-linen with deep iron-gall ink and walnut bronze.',
    tokens: {
      background: '#f6f1e5',
      card: '#fdfbf6',
      foreground: '#241e17',
      muted: '#ebe4d3',
      mutedForeground: '#6d5a45',
      border: '#dacdb6',
      primary: '#453225',
      primaryForeground: '#faf7f2',
      accent: '#eeddc7',
      accentForeground: '#2e1c0c',
      secondary: '#ede5d5',
      secondaryForeground: '#382a1d',
      chabad: '#854d0e',
      candle: '#9a3412',
      ring: '#78350f',
      font: 'serif',
    },
  },
  {
    id: 'yemenite-filigree',
    name: 'Yemenite Filigree Silver',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Desert oasis parchment with deep lapis lazuli and hand-crafted silver filigree.',
    tokens: {
      background: '#faf6ee',
      card: '#ffffff',
      foreground: '#221f1a',
      muted: '#efe8da',
      mutedForeground: '#696052',
      border: '#ded2be',
      primary: '#1e40af',
      primaryForeground: '#eff6ff',
      accent: '#e2e8f0',
      accentForeground: '#0f172a',
      secondary: '#f2ebde',
      secondaryForeground: '#332e25',
      chabad: '#92400e',
      candle: '#b45309',
      ring: '#2563eb',
      font: 'serif',
    },
  },
  {
    id: 'lubavitch-court',
    name: 'Lubavitch Royal Court',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Imperial Chassidic sapphire-indigo with warm honey gold on heirloom cream linen.',
    tokens: {
      background: '#f9f6ef',
      card: '#fffefb',
      foreground: '#1c2235',
      muted: '#f0eadc',
      mutedForeground: '#5e6478',
      border: '#dfd6c3',
      primary: '#1e3a8a',
      primaryForeground: '#f5f8ff',
      accent: '#e8effd',
      accentForeground: '#172554',
      secondary: '#f3efe4',
      secondaryForeground: '#283048',
      chabad: '#b45309',
      candle: '#c2410c',
      ring: '#2563eb',
      font: 'serif',
    },
  },
  {
    id: 'soncino-press',
    name: 'Soncino Renaissance Press',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: '15th-century Italian Hebrew press rag paper with Venetian rubric crimson and sepia bronze.',
    tokens: {
      background: '#f5efe2',
      card: '#fdfaf3',
      foreground: '#281c15',
      muted: '#ebe2cf',
      mutedForeground: '#6c5646',
      border: '#d9cbb2',
      primary: '#881337',
      primaryForeground: '#fff1f2',
      accent: '#f3e5d8',
      accentForeground: '#3f1d1d',
      secondary: '#efe7d6',
      secondaryForeground: '#3b281e',
      chabad: '#78350f',
      candle: '#9a3412',
      ring: '#9f1239',
      font: 'serif',
    },
  },
  {
    id: 'prague-altneushul',
    name: 'Prague Altneushul Gothic',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Historic Bohemian sandstone parchment with deep Maharal garnet and wrought-iron slate.',
    tokens: {
      background: '#f4f0e8',
      card: '#fcfaf5',
      foreground: '#23201c',
      muted: '#e8e2d5',
      mutedForeground: '#635c51',
      border: '#d5ccb9',
      primary: '#6b1d2f',
      primaryForeground: '#fdf2f4',
      accent: '#ebe3d5',
      accentForeground: '#331d22',
      secondary: '#ece7dc',
      secondaryForeground: '#36302a',
      chabad: '#854d0e',
      candle: '#9a3412',
      ring: '#7f1d1d',
      font: 'serif',
    },
  },
  {
    id: 'amsterdam-portuguese',
    name: 'Amsterdam Esnoga Brass',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Candlelit Portuguese Synagogue mahogany, warm chandelier brass, and Delft porcelain blue.',
    tokens: {
      background: '#f8f4ec',
      card: '#fffdf9',
      foreground: '#261c14',
      muted: '#efe7d8',
      mutedForeground: '#6b5744',
      border: '#dfd2bc',
      primary: '#1d4ed8',
      primaryForeground: '#eff6ff',
      accent: '#e0e7ff',
      accentForeground: '#1e3a8a',
      secondary: '#f3ecdf',
      secondaryForeground: '#3b2b1e',
      chabad: '#92400e',
      candle: '#b45309',
      ring: '#1d4ed8',
      font: 'serif',
    },
  },
  {
    id: 'bukharan-silk',
    name: 'Bukharan Royal Suzani',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Central Asian silk cream embroidered with pomegranate magenta, Samarkand turquoise, and gold.',
    tokens: {
      background: '#fcf7f2',
      card: '#ffffff',
      foreground: '#2a1822',
      muted: '#f5eae2',
      mutedForeground: '#755362',
      border: '#e6d3c7',
      primary: '#9d174d',
      primaryForeground: '#fdf2f8',
      accent: '#fce7f3',
      accentForeground: '#500724',
      secondary: '#f7eee8',
      secondaryForeground: '#422031',
      chabad: '#0f766e',
      candle: '#b45309',
      ring: '#be185d',
      font: 'serif',
    },
  },
  {
    id: 'aleppo-codex',
    name: 'Keter Aram Tzova (Aleppo)',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Ancient Levantine vellum with scribal iron-gall umber and desert vermilion.',
    tokens: {
      background: '#f5eedc',
      card: '#fcf8ee',
      foreground: '#291e14',
      muted: '#ebe1c8',
      mutedForeground: '#6b5842',
      border: '#d8c8a8',
      primary: '#5c3a21',
      primaryForeground: '#faf6f0',
      accent: '#ede0c4',
      accentForeground: '#332010',
      secondary: '#efe6cf',
      secondaryForeground: '#3d2b1a',
      chabad: '#9a3412',
      candle: '#b45309',
      ring: '#78350f',
      font: 'serif',
    },
  },
  {
    id: 'hebron-patriarchs',
    name: 'Hebron Machpelah Stone',
    category: 'traditional',
    badgeLabel: 'Traditional',
    description: 'Ancient Judean Herodian ashlar stone with deep bronze-olive and royal sapphire.',
    tokens: {
      background: '#f7f4ed',
      card: '#fffdf9',
      foreground: '#24221b',
      muted: '#ede8dc',
      mutedForeground: '#645f50',
      border: '#dcd4c2',
      primary: '#365314',
      primaryForeground: '#f7fee7',
      accent: '#ecfccb',
      accentForeground: '#1a2e05',
      secondary: '#f1ede2',
      secondaryForeground: '#333025',
      chabad: '#1e3a8a',
      candle: '#b45309',
      ring: '#4d7c0f',
      font: 'serif',
    },
  },

  // =========================================================================
  // MINIMALIST THEMES (19)
  // =========================================================================
  {
    id: 'modern',
    name: 'Modern Studio',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Crisp gallery white with refined cobalt blue and clean geometric sans-serif.',
    tokens: {
      background: '#fafbfd',
      card: '#ffffff',
      foreground: '#1c2130',
      muted: '#f1f3f8',
      mutedForeground: '#5c667d',
      border: '#e4e8f0',
      primary: '#3a5bd9',
      primaryForeground: '#f8faff',
      accent: '#eef1f8',
      accentForeground: '#262c3e',
      secondary: '#f3f5fa',
      secondaryForeground: '#2e3548',
      chabad: '#8f6211',
      candle: '#b05a17',
      ring: '#5a7df0',
      font: 'sans',
    },
  },
  {
    id: 'minimalist-mono',
    name: 'Pure Minimalist',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Architectural monochrome ink on pure white paper — whisper-quiet and ink-friendly.',
    tokens: {
      background: '#fafafa',
      card: '#ffffff',
      foreground: '#18181b',
      muted: '#f4f4f5',
      mutedForeground: '#52525b',
      border: '#e4e4e7',
      primary: '#18181b',
      primaryForeground: '#ffffff',
      accent: '#f4f4f5',
      accentForeground: '#18181b',
      secondary: '#f4f4f5',
      secondaryForeground: '#27272a',
      chabad: '#3f3f46',
      candle: '#71717a',
      ring: '#3f3f46',
      font: 'sans',
    },
  },
  {
    id: 'minimalist-linen',
    name: 'Nordic Linen',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Soft warm alabaster paper with muted stone ink for modern home framing.',
    tokens: {
      background: '#f6f5f2',
      card: '#fcfbf9',
      foreground: '#262522',
      muted: '#eeece7',
      mutedForeground: '#6b6860',
      border: '#e2dfd8',
      primary: '#44403c',
      primaryForeground: '#fafaf9',
      accent: '#eceae4',
      accentForeground: '#292524',
      secondary: '#f0eee9',
      secondaryForeground: '#44403c',
      chabad: '#78552b',
      candle: '#9a5b25',
      ring: '#57534e',
      font: 'sans',
    },
  },
  {
    id: 'forest',
    name: 'Botanical Sage',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Calm evergreen ink on unweighted archival cotton paper.',
    tokens: {
      background: '#f3f7f2',
      card: '#ffffff',
      foreground: '#212b23',
      muted: '#e8efe6',
      mutedForeground: '#617062',
      border: '#d9e4d6',
      primary: '#2f6b4f',
      primaryForeground: '#effaf2',
      accent: '#e5eee4',
      accentForeground: '#263528',
      secondary: '#edf3ea',
      secondaryForeground: '#33453a',
      chabad: '#9a6a12',
      candle: '#b0671a',
      ring: '#3f8a64',
      font: 'sans',
    },
  },
  {
    id: 'aqua',
    name: 'Kinneret Mist',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Crisp Sea of Galilee teal ink on bright mist-tinted paper.',
    tokens: {
      background: '#eff7f9',
      card: '#ffffff',
      foreground: '#0d3540',
      muted: '#e1f0f4',
      mutedForeground: '#466f7c',
      border: '#cbe3ea',
      primary: '#0d7d95',
      primaryForeground: '#f0fbfd',
      accent: '#e1f1f5',
      accentForeground: '#104049',
      secondary: '#e7f3f6',
      secondaryForeground: '#124049',
      chabad: '#9a6a12',
      candle: '#b0671a',
      ring: '#1a9cb4',
      font: 'sans',
    },
  },
  {
    id: 'tel-aviv-bauhaus',
    name: 'Tel Aviv Bauhaus',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Sun-washed white stucco with Mediterranean cerulean and warm terracotta.',
    tokens: {
      background: '#f9f8f5',
      card: '#ffffff',
      foreground: '#1e242b',
      muted: '#f0eee9',
      mutedForeground: '#5c6670',
      border: '#e2dfd7',
      primary: '#0369a1',
      primaryForeground: '#f0f9ff',
      accent: '#e0f2fe',
      accentForeground: '#0c4a6e',
      secondary: '#f2f0eb',
      secondaryForeground: '#26303a',
      chabad: '#b45309',
      candle: '#c2410c',
      ring: '#0284c7',
      font: 'sans',
    },
  },
  {
    id: 'galilee-olive',
    name: 'Galilee Olive & Fig',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Organic olive grove greens paired with deep fig-plum highlights on soft stone.',
    tokens: {
      background: '#f5f6f1',
      card: '#fdfdfb',
      foreground: '#23291c',
      muted: '#eaede2',
      mutedForeground: '#5b6450',
      border: '#dadfd0',
      primary: '#3f6212',
      primaryForeground: '#f7fee7',
      accent: '#ecfccb',
      accentForeground: '#365314',
      secondary: '#eef1e6',
      secondaryForeground: '#2e3824',
      chabad: '#701a75',
      candle: '#b45309',
      ring: '#4d7c0f',
      font: 'sans',
    },
  },
  {
    id: 'judean-rose',
    name: 'Desert Rose & Clay',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Warm Judean desert rose-sand with muted terracotta clay and bronze.',
    tokens: {
      background: '#fbf7f5',
      card: '#ffffff',
      foreground: '#2c201e',
      muted: '#f4ebe7',
      mutedForeground: '#755c56',
      border: '#e7d9d3',
      primary: '#881337',
      primaryForeground: '#fff1f2',
      accent: '#ffe4e6',
      accentForeground: '#4c0519',
      secondary: '#f7efec',
      secondaryForeground: '#3f2926',
      chabad: '#92400e',
      candle: '#c2410c',
      ring: '#9f1239',
      font: 'sans',
    },
  },
  {
    id: 'nordic-birch',
    name: 'Nordic Minimal Birch',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Light Scandinavian birch tint with matte slate navy and burnt orange candle.',
    tokens: {
      background: '#fbfbfa',
      card: '#ffffff',
      foreground: '#18181b',
      muted: '#f1f1ef',
      mutedForeground: '#52525b',
      border: '#e4e4e7',
      primary: '#1e293b',
      primaryForeground: '#ffffff',
      accent: '#e0f2fe',
      accentForeground: '#0369a1',
      secondary: '#f4f4f5',
      secondaryForeground: '#27272a',
      chabad: '#d97706',
      candle: '#c2410c',
      ring: '#0284c7',
      font: 'sans',
    },
  },
  {
    id: 'negev-sand',
    name: 'Negev Desert Dawn',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Warm dunes of the Negev with sun-baked terracotta clay and wild olive sage.',
    tokens: {
      background: '#fcf9f2',
      card: '#ffffff',
      foreground: '#29211b',
      muted: '#f3ece0',
      mutedForeground: '#716053',
      border: '#e5d9c7',
      primary: '#9a3412',
      primaryForeground: '#fff7ed',
      accent: '#ffedd5',
      accentForeground: '#7c2d12',
      secondary: '#f5ede0',
      secondaryForeground: '#3d2e24',
      chabad: '#4d7c0f',
      candle: '#ea580c',
      ring: '#c2410c',
      font: 'sans',
    },
  },
  {
    id: 'tel-aviv-bauhaus-white',
    name: 'Tel Aviv Bauhaus White',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Pristine architectural White City canvas with stark ultramarine and coral.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#09090b',
      muted: '#f4f4f5',
      mutedForeground: '#52525b',
      border: '#e4e4e7',
      primary: '#2563eb',
      primaryForeground: '#ffffff',
      accent: '#dbeafe',
      accentForeground: '#1e3a8a',
      secondary: '#f8fafc',
      secondaryForeground: '#0f172a',
      chabad: '#0284c7',
      candle: '#dc2626',
      ring: '#2563eb',
      font: 'sans',
    },
  },
  {
    id: 'galilee-lavender',
    name: 'Galilee Lavender Mist',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Morning mist over Mount Meron with soft lilac tone, royal plum, and golden zmanim.',
    tokens: {
      background: '#fbf8fe',
      card: '#ffffff',
      foreground: '#23182b',
      muted: '#f2eaf9',
      mutedForeground: '#695574',
      border: '#e4d4ee',
      primary: '#6b21a8',
      primaryForeground: '#faf5ff',
      accent: '#f3e8ff',
      accentForeground: '#581c87',
      secondary: '#f6effb',
      secondaryForeground: '#382247',
      chabad: '#a16207',
      candle: '#c2410c',
      ring: '#9333ea',
      font: 'sans',
    },
  },
  {
    id: 'swiss-mono',
    name: 'Swiss Architectural Grid',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Ultra-modern Helvetica-inspired layout with graphite typography and cyan techelet.',
    tokens: {
      background: '#f8fafc',
      card: '#ffffff',
      foreground: '#0f172a',
      muted: '#f1f5f9',
      mutedForeground: '#475569',
      border: '#cbd5e1',
      primary: '#0284c7',
      primaryForeground: '#ffffff',
      accent: '#e0f2fe',
      accentForeground: '#0369a1',
      secondary: '#f1f5f9',
      secondaryForeground: '#1e293b',
      chabad: '#0f766e',
      candle: '#e11d48',
      ring: '#0284c7',
      font: 'sans',
    },
  },
  {
    id: 'eilat-coral-reef',
    name: 'Red Sea Coral & Reef',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Sunlit Eilat shore paper with deep Red Sea lagoon teal and warm coral accents.',
    tokens: {
      background: '#f7fbfc',
      card: '#ffffff',
      foreground: '#132a32',
      muted: '#e8f3f6',
      mutedForeground: '#4d6f7a',
      border: '#cfe3e8',
      primary: '#0e7490',
      primaryForeground: '#f0fdfa',
      accent: '#ccfbf1',
      accentForeground: '#115e59',
      secondary: '#edf6f8',
      secondaryForeground: '#1e3f4a',
      chabad: '#be123c',
      candle: '#ea580c',
      ring: '#06b6d4',
      font: 'sans',
    },
  },
  {
    id: 'carmel-pine',
    name: 'Mount Carmel Woodland',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Fresh northern forest eucalyptus and warm cedar bark on crisp studio white.',
    tokens: {
      background: '#f4f7f5',
      card: '#ffffff',
      foreground: '#1a2821',
      muted: '#e6eee9',
      mutedForeground: '#53685d',
      border: '#d3e0d8',
      primary: '#115e59',
      primaryForeground: '#f0fdfa',
      accent: '#ccfbf1',
      accentForeground: '#134e4a',
      secondary: '#ebf2ee',
      secondaryForeground: '#24382e',
      chabad: '#854d0e',
      candle: '#c2410c',
      ring: '#0d9488',
      font: 'sans',
    },
  },
  {
    id: 'ein-gedi-oasis',
    name: 'Ein Gedi Oasis Spring',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Judean waterfall turquoise and date-palm bronze on warm desert travertine.',
    tokens: {
      background: '#faf8f3',
      card: '#ffffff',
      foreground: '#1f2826',
      muted: '#f0ece1',
      mutedForeground: '#636960',
      border: '#e0d9c8',
      primary: '#0f766e',
      primaryForeground: '#f0fdfa',
      accent: '#ccfbf1',
      accentForeground: '#134e4a',
      secondary: '#f4f0e6',
      secondaryForeground: '#2c3633',
      chabad: '#92400e',
      candle: '#b45309',
      ring: '#14b8a6',
      font: 'sans',
    },
  },
  {
    id: 'herzliya-marina',
    name: 'Herzliya Marina Yacht',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Nautical Mediterranean navy, crisp sail white, and burnished compass brass.',
    tokens: {
      background: '#f6f9fc',
      card: '#ffffff',
      foreground: '#0f1f38',
      muted: '#e9f0f8',
      mutedForeground: '#4f6380',
      border: '#d5e1ef',
      primary: '#1e3a8a',
      primaryForeground: '#ffffff',
      accent: '#dbeafe',
      accentForeground: '#1e3a8a',
      secondary: '#eef3f9',
      secondaryForeground: '#1e3252',
      chabad: '#b45309',
      candle: '#d97706',
      ring: '#2563eb',
      font: 'sans',
    },
  },
  {
    id: 'jaffa-citrus',
    name: 'Jaffa Courtyard Citrus',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Old Jaffa sandstone with vibrant orchard orange and Mediterranean harbor blue.',
    tokens: {
      background: '#fdfaf5',
      card: '#ffffff',
      foreground: '#261e17',
      muted: '#f6efe4',
      mutedForeground: '#6e5d4f',
      border: '#e8dcc9',
      primary: '#c2410c',
      primaryForeground: '#fff7ed',
      accent: '#ffedd5',
      accentForeground: '#7c2d12',
      secondary: '#f8f2e8',
      secondaryForeground: '#3a2b1f',
      chabad: '#0369a1',
      candle: '#d97706',
      ring: '#ea580c',
      font: 'sans',
    },
  },
  {
    id: 'japanese-washi',
    name: 'Kyoto Washi & Indigo',
    category: 'minimalist',
    badgeLabel: 'Minimalist',
    description: 'Artisanal warm mulberry paper with deep sumi-indigo and persimmon flame.',
    tokens: {
      background: '#f7f5ef',
      card: '#fdfcf9',
      foreground: '#1e2028',
      muted: '#edeae0',
      mutedForeground: '#5e6068',
      border: '#dcd7c9',
      primary: '#312e81',
      primaryForeground: '#eef2ff',
      accent: '#e0e7ff',
      accentForeground: '#1e1b4b',
      secondary: '#f1eee5',
      secondaryForeground: '#2c2e3b',
      chabad: '#9a3412',
      candle: '#c2410c',
      ring: '#4338ca',
      font: 'sans',
    },
  },

  // =========================================================================
  // FESTIVE & SEASONAL THEMES (8)
  // =========================================================================
  {
    id: 'rosh-hashanah-gold',
    name: 'Tishrei Apple & Honey',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Festive High Holiday cream with dipped-honey amber and orchard pomegranate crimson.',
    tokens: {
      background: '#fdf9f0',
      card: '#ffffff',
      foreground: '#2b1d12',
      muted: '#f7efe0',
      mutedForeground: '#735b43',
      border: '#eadbc2',
      primary: '#991b1b',
      primaryForeground: '#fef2f2',
      accent: '#fef3c7',
      accentForeground: '#78350f',
      secondary: '#f9f2e6',
      secondaryForeground: '#3f2817',
      chabad: '#b45309',
      candle: '#d97706',
      ring: '#b45309',
      font: 'serif',
    },
  },
  {
    id: 'sukkot-etrog',
    name: 'Sukkot Etrog & Lulav',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Joyous harvest citron gold and date-palm emerald on warm sukkah parchment.',
    tokens: {
      background: '#f9fbf4',
      card: '#ffffff',
      foreground: '#1d2818',
      muted: '#eef3e4',
      mutedForeground: '#56684c',
      border: '#dce5cc',
      primary: '#15803d',
      primaryForeground: '#f0fdf4',
      accent: '#fef9c3',
      accentForeground: '#713f12',
      secondary: '#f2f6ea',
      secondaryForeground: '#293b21',
      chabad: '#a16207',
      candle: '#ca8a04',
      ring: '#16a34a',
      font: 'serif',
    },
  },
  {
    id: 'chanukah-menorah',
    name: 'Chanukah Menorah Glow',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Radiant festival olive-oil gold and royal techelet blue on luminous alabaster.',
    tokens: {
      background: '#f8faff',
      card: '#ffffff',
      foreground: '#172554',
      muted: '#edf2fc',
      mutedForeground: '#4b5e8a',
      border: '#d7e2f7',
      primary: '#1d4ed8',
      primaryForeground: '#ffffff',
      accent: '#fef3c7',
      accentForeground: '#78350f',
      secondary: '#f1f5fd',
      secondaryForeground: '#1e3a8a',
      chabad: '#b45309',
      candle: '#d97706',
      ring: '#2563eb',
      font: 'serif',
    },
  },
  {
    id: 'tu-bishvat-blossom',
    name: 'Tu BiShvat Almond Blossom',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Springtime Galilee almond-petal blush, botanical sage, and carob-bark brown.',
    tokens: {
      background: '#fdf8fa',
      card: '#ffffff',
      foreground: '#2b1e23',
      muted: '#f7edf1',
      mutedForeground: '#735863',
      border: '#ead8e0',
      primary: '#9d174d',
      primaryForeground: '#fdf2f8',
      accent: '#fce7f3',
      accentForeground: '#831843',
      secondary: '#f9f0f4',
      secondaryForeground: '#452633',
      chabad: '#3f6212',
      candle: '#b45309',
      ring: '#db2777',
      font: 'sans',
    },
  },
  {
    id: 'purim-shushan',
    name: 'Shushan Royal Scroll',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Megillah parchment with Persian royal purple, turquoise techelet, and crown gold.',
    tokens: {
      background: '#fbf7fe',
      card: '#ffffff',
      foreground: '#261533',
      muted: '#f4ebfa',
      mutedForeground: '#6b4f80',
      border: '#e5d4f2',
      primary: '#7e22ce',
      primaryForeground: '#faf5ff',
      accent: '#f3e8ff',
      accentForeground: '#581c87',
      secondary: '#f7f0fc',
      secondaryForeground: '#3b1d52',
      chabad: '#0e7490',
      candle: '#d97706',
      ring: '#9333ea',
      font: 'serif',
    },
  },
  {
    id: 'pesach-matzah',
    name: 'Pesach Seder & Wine',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Crisp kittel linen white with Four-Cups Kiddush wine and gilded Elijah cup gold.',
    tokens: {
      background: '#fcfaf7',
      card: '#ffffff',
      foreground: '#29171c',
      muted: '#f5eee9',
      mutedForeground: '#70555b',
      border: '#e6d8d2',
      primary: '#881337',
      primaryForeground: '#fff1f2',
      accent: '#ffe4e6',
      accentForeground: '#4c0519',
      secondary: '#f8f2ee',
      secondaryForeground: '#422029',
      chabad: '#a16207',
      candle: '#b45309',
      ring: '#9f1239',
      font: 'serif',
    },
  },
  {
    id: 'shavuot-sinai',
    name: 'Shavuot Sinai Florals',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Blooming Mount Sinai meadow green, milk-and-honey cream, and Torah sapphire.',
    tokens: {
      background: '#f6fbf7',
      card: '#ffffff',
      foreground: '#16291e',
      muted: '#e8f4ec',
      mutedForeground: '#4c6b58',
      border: '#d2e7d9',
      primary: '#15803d',
      primaryForeground: '#f0fdf4',
      accent: '#dcfce7',
      accentForeground: '#14532d',
      secondary: '#edf7f0',
      secondaryForeground: '#1e3d2b',
      chabad: '#1d4ed8',
      candle: '#b45309',
      ring: '#22c55e',
      font: 'serif',
    },
  },
  {
    id: 'shabbat-kallah',
    name: 'Shabbat Kallah Pearl',
    category: 'seasonal',
    badgeLabel: 'Seasonal',
    description: 'Pure white Shabbos tablecloth with soft pearl champagne, sterling silver, and candle gold.',
    tokens: {
      background: '#fcfbf9',
      card: '#ffffff',
      foreground: '#242220',
      muted: '#f3f0ea',
      mutedForeground: '#69635b',
      border: '#e5dfd5',
      primary: '#57534e',
      primaryForeground: '#fafaf9',
      accent: '#fef3c7',
      accentForeground: '#78350f',
      secondary: '#f6f4ef',
      secondaryForeground: '#383430',
      chabad: '#a16207',
      candle: '#d97706',
      ring: '#78716c',
      font: 'serif',
    },
  },

  // =========================================================================
  // HIGH-CONTRAST THEMES (11)
  // =========================================================================
  {
    id: 'high-contrast-print',
    name: 'High-Contrast Print',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'Pure white paper, jet-black grid borders, and ultra-crisp cobalt & crimson ink for maximum legibility.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#000000',
      muted: '#f0f2f5',
      mutedForeground: '#1f2937',
      border: '#111827',
      primary: '#0028a8',
      primaryForeground: '#ffffff',
      accent: '#e5edff',
      accentForeground: '#000000',
      secondary: '#f3f4f6',
      secondaryForeground: '#000000',
      chabad: '#7c2d12',
      candle: '#991b1b',
      ring: '#0028a8',
      font: 'sans',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-gold',
    name: 'Bold Black & Gold',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'High-visibility ink with deep obsidian borders and rich bronze-gold highlights.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#09090b',
      muted: '#f4f4f5',
      mutedForeground: '#18181b',
      border: '#18181b',
      primary: '#09090b',
      primaryForeground: '#ffffff',
      accent: '#fef3c7',
      accentForeground: '#09090b',
      secondary: '#f4f4f5',
      secondaryForeground: '#09090b',
      chabad: '#92400e',
      candle: '#b45309',
      ring: '#92400e',
      font: 'serif',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-emerald',
    name: 'Stark Emerald & Ink',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'High-definition 1.5px black rules with deep forest emerald and dark amber on pure white.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#05150e',
      muted: '#eef5f1',
      mutedForeground: '#142920',
      border: '#0f172a',
      primary: '#065f46',
      primaryForeground: '#ffffff',
      accent: '#d1fae5',
      accentForeground: '#05150e',
      secondary: '#f1f5f9',
      secondaryForeground: '#05150e',
      chabad: '#78350f',
      candle: '#9a3412',
      ring: '#065f46',
      font: 'sans',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-ruby',
    name: 'Editorial Ruby & Black',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'Bold newspaper-grade serif typography with 1.5px rules and crimson-ruby accents.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#09090b',
      muted: '#f5f5f5',
      mutedForeground: '#171717',
      border: '#171717',
      primary: '#991b1b',
      primaryForeground: '#ffffff',
      accent: '#fee2e2',
      accentForeground: '#09090b',
      secondary: '#f5f5f5',
      secondaryForeground: '#09090b',
      chabad: '#1e3a8a',
      candle: '#9a3412',
      ring: '#991b1b',
      font: 'serif',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-amber',
    name: 'High-Contrast Dark Amber & Ink',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'Stark white paper with 1.5px jet-black borders, deep amber bronze, and royal navy.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#09090b',
      muted: '#f4f4f5',
      mutedForeground: '#18181b',
      border: '#09090b',
      primary: '#b45309',
      primaryForeground: '#ffffff',
      accent: '#fef3c7',
      accentForeground: '#09090b',
      secondary: '#f4f4f5',
      secondaryForeground: '#09090b',
      chabad: '#1e3a8a',
      candle: '#c2410c',
      ring: '#b45309',
      font: 'sans',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-indigo',
    name: 'High-Contrast Tzfat Indigo',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: '1.5px stark rules with deepest Tzfat night indigo and vivid crimson flame on pure white.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#020617',
      muted: '#f1f5f9',
      mutedForeground: '#0f172a',
      border: '#0f172a',
      primary: '#312e81',
      primaryForeground: '#ffffff',
      accent: '#e0e7ff',
      accentForeground: '#020617',
      secondary: '#f8fafc',
      secondaryForeground: '#020617',
      chabad: '#854d0e',
      candle: '#991b1b',
      ring: '#3730a3',
      font: 'serif',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-sepia',
    name: 'High-Contrast Library Sepia',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'Warm cream paper with 1.5px dark chocolate-espresso rules and rich sienna highlights.',
    tokens: {
      background: '#fffdf7',
      card: '#ffffff',
      foreground: '#1c1917',
      muted: '#f5f0e6',
      mutedForeground: '#292524',
      border: '#1c1917',
      primary: '#7c2d12',
      primaryForeground: '#ffffff',
      accent: '#ffedd5',
      accentForeground: '#1c1917',
      secondary: '#f7f2e9',
      secondaryForeground: '#1c1917',
      chabad: '#854d0e',
      candle: '#b45309',
      ring: '#7c2d12',
      font: 'serif',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-teal',
    name: 'High-Contrast Deep Teal',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: '1.5px jet-black rules with ultra-legible ocean teal and burnt orange on pure white.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#042f2e',
      muted: '#f0fdfa',
      mutedForeground: '#134e4a',
      border: '#09090b',
      primary: '#0f766e',
      primaryForeground: '#ffffff',
      accent: '#ccfbf1',
      accentForeground: '#042f2e',
      secondary: '#f4f4f5',
      secondaryForeground: '#09090b',
      chabad: '#9a3412',
      candle: '#b45309',
      ring: '#0f766e',
      font: 'sans',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-plum',
    name: 'High-Contrast Royal Plum',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: '1.5px stark black borders with deep imperial purple and dark bronze on pure white.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#1e1b4b',
      muted: '#faf5ff',
      mutedForeground: '#3b0764',
      border: '#09090b',
      primary: '#6b21a8',
      primaryForeground: '#ffffff',
      accent: '#f3e8ff',
      accentForeground: '#1e1b4b',
      secondary: '#f4f4f5',
      secondaryForeground: '#09090b',
      chabad: '#854d0e',
      candle: '#9a3412',
      ring: '#6b21a8',
      font: 'serif',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-monochrome',
    name: 'Archival Laser B&W',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: 'Pure black & greyscale 1.5px rules optimized for monochrome laser printers & photocopiers.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#000000',
      muted: '#f4f4f5',
      mutedForeground: '#27272a',
      border: '#000000',
      primary: '#000000',
      primaryForeground: '#ffffff',
      accent: '#e4e4e7',
      accentForeground: '#000000',
      secondary: '#f4f4f5',
      secondaryForeground: '#000000',
      chabad: '#18181b',
      candle: '#27272a',
      ring: '#000000',
      font: 'sans',
      gridStrokeWidth: '1.5px',
    },
  },
  {
    id: 'high-contrast-olive',
    name: 'High-Contrast Botanical Olive',
    category: 'high-contrast',
    badgeLabel: 'High-Contrast',
    description: '1.5px black rules with deep Judean olive green and warm copper on pure white.',
    tokens: {
      background: '#ffffff',
      card: '#ffffff',
      foreground: '#1a2e05',
      muted: '#f7fee7',
      mutedForeground: '#365314',
      border: '#09090b',
      primary: '#3f6212',
      primaryForeground: '#ffffff',
      accent: '#ecfccb',
      accentForeground: '#1a2e05',
      secondary: '#f4f4f5',
      secondaryForeground: '#09090b',
      chabad: '#7c2d12',
      candle: '#9a3412',
      ring: '#3f6212',
      font: 'sans',
      gridStrokeWidth: '1.5px',
    },
  },

  // =========================================================================
  // DARK / NIGHT THEMES (10)
  // =========================================================================
  {
    id: 'midnight',
    name: 'Midnight Sapphire',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Deep navy night canvas with high-luminance silver-blue and gold zmanim.',
    tokens: {
      background: '#0b101b',
      card: '#121a2a',
      foreground: '#f8fafc',
      muted: '#1b263b',
      mutedForeground: '#cbd5e1',
      border: '#334155',
      primary: '#60a5fa',
      primaryForeground: '#090d16',
      accent: '#1e293b',
      accentForeground: '#f8fafc',
      secondary: '#1e293b',
      secondaryForeground: '#f1f5f9',
      chabad: '#fbbf24',
      candle: '#fb923c',
      ring: '#60a5fa',
      font: 'sans',
    },
  },
  {
    id: 'tzfat-mystic',
    name: 'Tzfat Mystic Night',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Deep Galilean indigo-violet sky with luminous techelet cyan and warm candle gold.',
    tokens: {
      background: '#0d0c1d',
      card: '#16142c',
      foreground: '#f5f3ff',
      muted: '#211e40',
      mutedForeground: '#c4b5fd',
      border: '#363163',
      primary: '#38bdf8',
      primaryForeground: '#082f49',
      accent: '#252147',
      accentForeground: '#f5f3ff',
      secondary: '#1e1b38',
      secondaryForeground: '#ede9fe',
      chabad: '#facc15',
      candle: '#fb923c',
      ring: '#38bdf8',
      font: 'serif',
    },
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian & Gold Leaf',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Velvet charcoal gallery backdrop with burnished 24k gold leaf and warm amber.',
    tokens: {
      background: '#0c0c0e',
      card: '#151519',
      foreground: '#fafafa',
      muted: '#222228',
      mutedForeground: '#d4d4d8',
      border: '#34343d',
      primary: '#eab308',
      primaryForeground: '#18181b',
      accent: '#27272a',
      accentForeground: '#fafafa',
      secondary: '#1f1f24',
      secondaryForeground: '#f4f4f5',
      chabad: '#f59e0b',
      candle: '#fb923c',
      ring: '#eab308',
      font: 'serif',
    },
  },
  {
    id: 'evergreen-nocturne',
    name: 'Jerusalem Pine Night',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Nocturnal Judean forest canvas with luminous sage-emerald and warm brass highlights.',
    tokens: {
      background: '#091410',
      card: '#10211b',
      foreground: '#ecfdf5',
      muted: '#173027',
      mutedForeground: '#a7f3d0',
      border: '#254a3d',
      primary: '#34d399',
      primaryForeground: '#062419',
      accent: '#18352b',
      accentForeground: '#ecfdf5',
      secondary: '#142a22',
      secondaryForeground: '#d1fae5',
      chabad: '#fbbf24',
      candle: '#fb923c',
      ring: '#34d399',
      font: 'sans',
    },
  },
  {
    id: 'aron-kodesh-velvet',
    name: 'Aron Kodesh Velvet',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Sanctuary royal wine velvet curtain with burnished gold embroidery and warm glow.',
    tokens: {
      background: '#14080e',
      card: '#1e0c15',
      foreground: '#fff1f2',
      muted: '#2a121e',
      mutedForeground: '#fda4af',
      border: '#45162b',
      primary: '#facc15',
      primaryForeground: '#261b02',
      accent: '#381628',
      accentForeground: '#fff1f2',
      secondary: '#250f1b',
      secondaryForeground: '#fecdd3',
      chabad: '#f59e0b',
      candle: '#fb923c',
      ring: '#facc15',
      font: 'serif',
    },
  },
  {
    id: 'techelet-aurora',
    name: 'Techelet Aurora Night',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Abyssal deep navy ocean night sky with vibrant electric cyan and radiant star gold.',
    tokens: {
      background: '#070d19',
      card: '#0f172a',
      foreground: '#f8fafc',
      muted: '#1e293b',
      mutedForeground: '#94a3b8',
      border: '#334155',
      primary: '#38bdf8',
      primaryForeground: '#082f49',
      accent: '#1e293b',
      accentForeground: '#f8fafc',
      secondary: '#131f37',
      secondaryForeground: '#e2e8f0',
      chabad: '#fde047',
      candle: '#fb923c',
      ring: '#38bdf8',
      font: 'sans',
    },
  },
  {
    id: 'amethyst-sanctuary',
    name: 'Amethyst Sanctuary',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Mystic nocturnal amethyst violet with luminous lavender-indigo and menorah flame.',
    tokens: {
      background: '#110a1c',
      card: '#1a102b',
      foreground: '#faf5ff',
      muted: '#26173e',
      mutedForeground: '#d8b4fe',
      border: '#3b255e',
      primary: '#c084fc',
      primaryForeground: '#2e1065',
      accent: '#2c1b48',
      accentForeground: '#faf5ff',
      secondary: '#211336',
      secondaryForeground: '#f3e8ff',
      chabad: '#f59e0b',
      candle: '#fb923c',
      ring: '#c084fc',
      font: 'serif',
    },
  },
  {
    id: 'sinai-starlight',
    name: 'Sinai Desert Starlight',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Midnight desert sky over Mount Sinai with starry amber-gold and deep oasis cyan.',
    tokens: {
      background: '#0b0f17',
      card: '#131b26',
      foreground: '#f8fafc',
      muted: '#1c2838',
      mutedForeground: '#cbd5e1',
      border: '#2e4057',
      primary: '#fbbf24',
      primaryForeground: '#1c1917',
      accent: '#1e2d3d',
      accentForeground: '#f8fafc',
      secondary: '#172230',
      secondaryForeground: '#e2e8f0',
      chabad: '#38bdf8',
      candle: '#fb923c',
      ring: '#fbbf24',
      font: 'serif',
    },
  },
  {
    id: 'jerusalem-midnight-gold',
    name: 'Old City Midnight Lantern',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Warm cobblestone night slate lit by Old City alleyway lantern amber and limestone cream.',
    tokens: {
      background: '#12100e',
      card: '#1c1916',
      foreground: '#faf7f2',
      muted: '#29241f',
      mutedForeground: '#d6cfc2',
      border: '#423930',
      primary: '#f59e0b',
      primaryForeground: '#1c1917',
      accent: '#302922',
      accentForeground: '#faf7f2',
      secondary: '#241f1b',
      secondaryForeground: '#ede6da',
      chabad: '#fbbf24',
      candle: '#fb923c',
      ring: '#f59e0b',
      font: 'serif',
    },
  },
  {
    id: 'ruby-kiddush-night',
    name: 'Nocturnal Kiddush Ruby',
    category: 'dark',
    badgeLabel: 'Dark',
    description: 'Deep merlot-burgundy night canvas with luminous rose-gold and warm Shabbos flame.',
    tokens: {
      background: '#16070b',
      card: '#240c13',
      foreground: '#fff1f2',
      muted: '#36131d',
      mutedForeground: '#fecdd3',
      border: '#541d2d',
      primary: '#fb7185',
      primaryForeground: '#1f050b',
      accent: '#3d1521',
      accentForeground: '#fff1f2',
      secondary: '#2b0f17',
      secondaryForeground: '#ffe4e6',
      chabad: '#fbbf24',
      candle: '#fb923c',
      ring: '#fb7185',
      font: 'serif',
    },
  },
];

export function buildCustomTheme(draft: CustomThemeDraft): CalendarTheme {
  const isDarkPaper = getLuminance(draft.paper) < 0.45;
  const fg = isDarkPaper ? '#e8edf7' : '#1b2233';
  const blend = (r: number) => mixColors(draft.paper, fg, r);
  const isDarkAccent = getLuminance(draft.accent) < 0.45;

  return {
    id: draft.id,
    name: draft.name.trim() || 'Custom theme',
    category: 'custom',
    badgeLabel: 'Custom',
    custom: true,
    tokens: {
      background: draft.paper,
      card: draft.card,
      foreground: fg,
      muted: blend(isDarkPaper ? 0.12 : 0.05),
      mutedForeground: blend(0.6),
      border: blend(isDarkPaper ? 0.18 : 0.14),
      primary: draft.accent,
      primaryForeground: isDarkAccent ? '#f5f7ff' : '#1b2233',
      accent: blend(isDarkPaper ? 0.08 : 0.04),
      accentForeground: fg,
      secondary: blend(isDarkPaper ? 0.06 : 0.03),
      secondaryForeground: fg,
      chabad: draft.chabad,
      candle: draft.candle,
      ring: draft.accent,
      font: draft.font,
    },
  };
}

export function applyPaletteOverrides(
  baseTheme: CalendarTheme,
  overrides?: PaletteOverrides
): CalendarTheme {
  if (!overrides) return baseTheme;
  const hasAny =
    overrides.primary ||
    overrides.chabad ||
    overrides.candle ||
    overrides.paper ||
    overrides.font ||
    overrides.highContrastBorders ||
    overrides.printInkSaver ||
    (overrides.cellColorScheme && overrides.cellColorScheme !== 'uniform') ||
    overrides.cellDividerColor ||
    overrides.cellDividerWidth;

  if (!hasAny) return baseTheme;

  const nextTokens: ThemeTokens = { ...baseTheme.tokens };

  if (overrides.paper && HEX_COLOR_REGEX.test(overrides.paper)) {
    const isDarkPaper = getLuminance(overrides.paper) < 0.45;
    const fg = isDarkPaper ? '#f1f5f9' : '#18181b';
    nextTokens.background = overrides.paper;
    nextTokens.card = isDarkPaper ? mixColors(overrides.paper, '#ffffff', 0.06) : '#ffffff';
    nextTokens.foreground = fg;
    nextTokens.muted = mixColors(overrides.paper, fg, isDarkPaper ? 0.12 : 0.06);
    nextTokens.mutedForeground = mixColors(overrides.paper, fg, 0.65);
    nextTokens.border = mixColors(overrides.paper, fg, isDarkPaper ? 0.22 : 0.16);
  }

  if (overrides.primary && HEX_COLOR_REGEX.test(overrides.primary)) {
    const isDarkPrimary = getLuminance(overrides.primary) < 0.5;
    nextTokens.primary = overrides.primary;
    nextTokens.primaryForeground = isDarkPrimary ? '#ffffff' : '#0f172a';
    nextTokens.ring = overrides.primary;
    nextTokens.accent = mixColors(nextTokens.card, overrides.primary, 0.08);
  }

  if (overrides.chabad && HEX_COLOR_REGEX.test(overrides.chabad)) {
    nextTokens.chabad = overrides.chabad;
  }

  if (overrides.candle && HEX_COLOR_REGEX.test(overrides.candle)) {
    nextTokens.candle = overrides.candle;
  }

  if (overrides.font) {
    nextTokens.font = overrides.font;
  }

  if (overrides.printInkSaver) {
    nextTokens.background = '#ffffff';
    nextTokens.card = '#ffffff';
    nextTokens.foreground = '#09090b';
    nextTokens.muted = '#f4f4f5';
    nextTokens.mutedForeground = '#27272a';
  }

  // Apply cell divider color from selected cell color scheme or custom divider override
  if (overrides.cellColorScheme && overrides.cellColorScheme !== 'uniform') {
    const preset = CELL_COLOR_SCHEMES.find((s) => s.id === overrides.cellColorScheme);
    if (preset && preset.id !== 'checker-subtle') {
      const isDark = getLuminance(nextTokens.card) < 0.45;
      nextTokens.border = isDark
        ? mixColors(nextTokens.card, preset.divider, 0.55)
        : preset.divider;
    }
  }

  if (overrides.cellDividerColor && HEX_COLOR_REGEX.test(overrides.cellDividerColor)) {
    nextTokens.border = overrides.cellDividerColor;
  }

  if (overrides.cellDividerWidth) {
    nextTokens.gridStrokeWidth = overrides.cellDividerWidth;
  }

  if (overrides.highContrastBorders) {
    const isDark = getLuminance(nextTokens.card) < 0.45;
    nextTokens.border = isDark ? '#94a3b8' : '#18181b';
    nextTokens.mutedForeground = isDark ? '#e2e8f0' : '#1f2937';
    nextTokens.gridStrokeWidth = '1.5px';
  }

  return {
    ...baseTheme,
    tokens: nextTokens,
  };
}

/**
 * Resolves the background color for a specific calendar grid cell (rowIdx, colIdx)
 * based on the selected CellColorSchemeId & custom overrides, automatically
 * adapting for dark themes to maintain WCAG AA text contrast.
 */
export function getCellBackgroundColor(
  rowIdx: number,
  colIdx: number,
  theme: CalendarTheme,
  overrides?: PaletteOverrides,
  isBlank = false
): string | undefined {
  const schemeId: CellColorSchemeId = overrides?.cellColorScheme ?? 'uniform';
  if (schemeId === 'uniform') return undefined;

  const preset = CELL_COLOR_SCHEMES.find((s) => s.id === schemeId);
  if (!preset) return undefined;

  const baseCard = theme.tokens.card;
  const isDark = getLuminance(baseCard) < 0.45;

  const adaptColor = (lightHex: string, darkBlendHex?: string, ratio = 0.16): string => {
    if (!isDark) {
      return isBlank ? mixColors(lightHex, baseCard, 0.35) : lightHex;
    }
    const target = darkBlendHex ?? lightHex;
    return mixColors(baseCard, target, isBlank ? ratio * 0.6 : ratio);
  };

  if (schemeId === 'checker-subtle') {
    const isAlt = (rowIdx + colIdx) % 2 === 1;
    if (!isAlt) return isBlank ? mixColors(baseCard, theme.tokens.muted, 0.5) : baseCard;
    return isDark
      ? mixColors(baseCard, theme.tokens.primary, 0.13)
      : mixColors(baseCard, theme.tokens.primary, 0.065);
  }

  if (schemeId === 'stripe-rows') {
    const isAlt = rowIdx % 2 === 1;
    if (!isAlt) return baseCard;
    return isDark
      ? mixColors(baseCard, theme.tokens.primary, 0.14)
      : mixColors(baseCard, theme.tokens.primary, 0.075);
  }

  if (schemeId === 'stripe-cols') {
    if (colIdx === 6) {
      return isDark
        ? mixColors(baseCard, theme.tokens.chabad, 0.18)
        : mixColors(baseCard, theme.tokens.chabad, 0.1);
    }
    const isAlt = colIdx % 2 === 1;
    if (!isAlt) return baseCard;
    return isDark
      ? mixColors(baseCard, theme.tokens.primary, 0.12)
      : mixColors(baseCard, theme.tokens.primary, 0.065);
  }

  if (schemeId === 'weekday-spectrum' && preset.weekdayColors) {
    const dayColor = preset.weekdayColors[colIdx % 7];
    return adaptColor(dayColor, dayColor, 0.14);
  }

  if (schemeId === 'shabbat-framed') {
    if (colIdx === 6 && preset.shabbatColor) {
      return adaptColor(preset.shabbatColor, theme.tokens.chabad, 0.22);
    }
    if (colIdx === 5 && preset.erevShabbatColor) {
      return adaptColor(preset.erevShabbatColor, theme.tokens.candle, 0.12);
    }
    return baseCard;
  }

  if (schemeId === 'custom-cells') {
    const pattern: CellPatternType = overrides?.cellPattern ?? 'checker';
    const isAlt =
      pattern === 'rows'
        ? rowIdx % 2 === 1
        : pattern === 'columns'
        ? colIdx % 2 === 1
        : (rowIdx + colIdx) % 2 === 1;
    const rawA =
      overrides?.cellPrimaryColor && HEX_COLOR_REGEX.test(overrides.cellPrimaryColor)
        ? overrides.cellPrimaryColor
        : preset.cellA;
    const rawB =
      overrides?.cellAltColor && HEX_COLOR_REGEX.test(overrides.cellAltColor)
        ? overrides.cellAltColor
        : preset.cellB;
    return isAlt ? adaptColor(rawB, rawB, 0.22) : adaptColor(rawA, rawA, 0.1);
  }

  // Named checkerboard presets (checker-gold, checker-sapphire, checker-sage, checker-rose, checker-slate)
  const isAlt = (rowIdx + colIdx) % 2 === 1;
  return isAlt
    ? adaptColor(preset.cellB, preset.divider, 0.18)
    : adaptColor(preset.cellA, baseCard, 0.04);
}

/**
 * Returns the resolved divider gap width and color between calendar cells.
 */
export function getCellDividerConfig(
  theme: CalendarTheme,
  overrides?: PaletteOverrides
): { color: string; gapPx: '1px' | '1.5px' | '2px' } {
  const gapPx: '1px' | '1.5px' | '2px' =
    overrides?.cellDividerWidth ??
    theme.tokens.gridStrokeWidth ??
    (overrides?.highContrastBorders ? '1.5px' : '1px');
  return {
    color: theme.tokens.border,
    gapPx,
  };
}

export function resolveTheme(
  themeId: string,
  customThemes: CustomThemeDraft[] = [],
  overrides?: PaletteOverrides
): CalendarTheme {
  const custom = customThemes.find((t) => t.id === themeId);
  const base = custom
    ? buildCustomTheme(custom)
    : BUILTIN_THEMES.find((t) => t.id === themeId) ?? BUILTIN_THEMES[0];
  return applyPaletteOverrides(base, overrides);
}

export function getThemeStyleVars(theme: CalendarTheme): React.CSSProperties {
  const t = theme.tokens;
  const vars: Record<string, string> = {
    '--background': t.background,
    '--card': t.card,
    '--foreground': t.foreground,
    '--muted': t.muted,
    '--muted-foreground': t.mutedForeground,
    '--border': t.border,
    '--primary': t.primary,
    '--primary-foreground': t.primaryForeground,
    '--accent': t.accent,
    '--accent-foreground': t.accentForeground,
    '--secondary': t.secondary,
    '--secondary-foreground': t.secondaryForeground,
    '--chabad': t.chabad,
    '--candle': t.candle,
    '--ring': t.ring,
    '--custom-font-display':
      t.font === 'serif'
        ? '"Fraunces", Georgia, "Times New Roman", serif'
        : '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  };
  return vars as React.CSSProperties;
}
