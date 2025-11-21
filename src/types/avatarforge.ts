export enum AppStep {
  LANDING = 'LANDING',
  UPLOAD = 'UPLOAD',
  STYLES = 'STYLES',
  PROCESSING = 'PROCESSING',
  RESULTS = 'RESULTS'
}

export interface ArtStyle {
  id: string;
  name: string;
  description: string;
  promptModifier: string;
  previewColor: string; // Tailwind class or hex
  iconName: string;
}

export interface GeneratedAvatar {
  styleId: string;
  imageUrl: string;
  status: 'loading' | 'success' | 'error';
}

