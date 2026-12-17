import { Platform, useColorScheme } from 'react-native';

// Settle: warm paper, clay, sage and dusk. Serif headings, soft rounded shapes.
export type Palette = {
  bg: string;
  paper: string;
  card: string;
  ink: string;
  soft: string;
  faint: string;
  line: string;
  clay: string;
  clayDeep: string;
  sage: string;
  dusk: string;
  sun: string;
  onAccent: string;
  dark: boolean;
};

const light: Palette = {
  bg: '#F3ECE2',
  paper: '#FBF7F1',
  card: '#FFFDF9',
  ink: '#2E2622',
  soft: '#6D625A',
  faint: '#A1958B',
  line: '#E4D9CB',
  clay: '#C46A47',
  clayDeep: '#9E4F31',
  sage: '#7E9073',
  dusk: '#4D4466',
  sun: '#D9A441',
  onAccent: '#FFF8F2',
  dark: false,
};

const dark: Palette = {
  bg: '#1A1613',
  paper: '#221D19',
  card: '#2A241F',
  ink: '#F2E9DF',
  soft: '#B9ACA0',
  faint: '#7D7168',
  line: '#3A322B',
  clay: '#E08A66',
  clayDeep: '#C46A47',
  sage: '#9DB091',
  dusk: '#9C90C4',
  sun: '#E8B95A',
  onAccent: '#1A1613',
  dark: true,
};

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const serif = Platform.select({ ios: 'Georgia', default: 'serif' });

export const toneColor = (p: Palette, tone: 'clay' | 'sage' | 'dusk' | 'sun') => p[tone];

export const radius = { sm: 12, md: 20, lg: 28, pill: 999 };
