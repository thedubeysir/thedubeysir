export interface VideoFile {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  thumbnail?: string;
  lastPlayed?: number; // timestamp position
  duration?: number;
  isVaulted?: boolean;
}

export interface AppTheme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    surface: string;
    background: string;
    text: string;
  };
}

export enum PlaybackSpeed {
  S0_25 = 0.25,
  S0_5 = 0.5,
  S1_0 = 1.0,
  S1_25 = 1.25,
  S1_5 = 1.5,
  S2_0 = 2.0,
  S3_0 = 3.0,
}

export interface EqualizerPreset {
  id: string;
  name: string;
  gains: number[]; // 60, 170, 310, 600, 1k, 3k, 6k, 12k, 14k, 16k
}

export interface GeminiMovieInfo {
  title: string;
  year?: string;
  genre?: string;
  summary: string;
  rating?: string;
}
