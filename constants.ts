import { AppTheme, EqualizerPreset } from './types';

export const THEMES: AppTheme[] = [
  {
    id: 'dark-amoled',
    name: 'Dark AMOLED',
    colors: {
      primary: '#ef4444', // Red accent like typical players
      secondary: '#f87171',
      surface: '#000000',
      background: '#000000',
      text: '#ffffff',
    },
  },
  {
    id: 'neon-blue',
    name: 'Neon Blue',
    colors: {
      primary: '#06b6d4',
      secondary: '#22d3ee',
      surface: '#164e63',
      background: '#083344',
      text: '#ecfeff',
    },
  },
  {
    id: 'premium-gold',
    name: 'Premium Gold',
    colors: {
      primary: '#eab308',
      secondary: '#facc15',
      surface: '#422006',
      background: '#291403',
      text: '#fefce8',
    },
  },
  {
    id: 'minimal-white',
    name: 'Minimal White',
    colors: {
      primary: '#3b82f6',
      secondary: '#60a5fa',
      surface: '#f1f5f9',
      background: '#ffffff',
      text: '#0f172a',
    },
  },
  {
    id: 'anime',
    name: 'Anime Pink',
    colors: {
      primary: '#ec4899',
      secondary: '#f472b6',
      surface: '#831843',
      background: '#500724',
      text: '#fdf2f8',
    },
  },
];

export const EQ_PRESETS: EqualizerPreset[] = [
  { id: 'flat', name: 'Flat', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'bass', name: 'Bass Boost', gains: [10, 9, 6, 3, 0, 0, 0, 0, 0, 0] },
  { id: 'vocal', name: 'Vocal Boost', gains: [-2, -2, 0, 3, 8, 8, 3, 0, -2, -2] },
  { id: 'treble', name: 'Treble Boost', gains: [0, 0, 0, 0, 0, 3, 6, 9, 10, 10] },
  { id: 'rock', name: 'Rock', gains: [5, 4, 3, 1, 0, -1, 1, 3, 4, 5] },
];

export const FREQUENCIES = [60, 170, 310, 600, 1000, 3000, 6000, 12000, 14000, 16000];
