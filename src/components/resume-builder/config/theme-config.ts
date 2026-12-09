// Theme Colors Mapping.
export const themeColors = {
  black: '#000000',
  orange: '#E65100',
  darkRed: '#8B0000',
  darkBlue: '#000080',
  darkGreen: '#006400',
} as const;

// Theme Colors Read Only
export const themeColorsReadOnly = Object.freeze(themeColors);

// Theme Fonts Mapping
export const themeFonts = {
  cormorantGaramond: 'Cormorant Garamond',
  timesNewRoman: 'Times New Roman',
  inter: 'Inter',
} as const;

// Theme Fonts Read Only
export const themeFontsReadOnly = Object.freeze(themeFonts);

// Template presets: each template is a colour + font combination.
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  color: keyof typeof themeColors;
  font: keyof typeof themeFonts;
  premium: boolean;
}

export const resumeTemplates: ReadonlyArray<ResumeTemplate> = [
  { id: 'classic', name: 'Classic', description: 'Timeless black serif, ATS-safe.', color: 'black', font: 'timesNewRoman', premium: false },
  { id: 'modern', name: 'Modern', description: 'Clean sans-serif with navy accents.', color: 'darkBlue', font: 'inter', premium: false },
  { id: 'elegant', name: 'Elegant', description: 'Refined Cormorant Garamond lettering.', color: 'black', font: 'cormorantGaramond', premium: false },
  { id: 'executive', name: 'Executive', description: 'Confident forest green serif.', color: 'darkGreen', font: 'timesNewRoman', premium: true },
  { id: 'creative', name: 'Creative', description: 'Bold crimson with modern type.', color: 'darkRed', font: 'inter', premium: true },
  { id: 'vibrant', name: 'Vibrant', description: 'Warm orange accents, elegant serif.', color: 'orange', font: 'cormorantGaramond', premium: true },
];

export const TEMPLATE_STORAGE_KEY = 'resumeBuilder.template';
