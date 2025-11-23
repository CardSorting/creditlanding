export interface DropCreationSessionData {
  designSetId: string;
  avatarPreviews: string[];
  generatedAt: string;
  source: 'cardDesigner';
  signals?: {
    viewTime: number;
    regenerationCount: number;
  };
}

const SESSION_KEY = 'dropCreationSession';

const isBrowser = typeof window !== 'undefined' && typeof sessionStorage !== 'undefined';

export function saveDropCreationSession(data: DropCreationSessionData): void {
  if (!isBrowser) return;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

export function getDropCreationSession(): DropCreationSessionData | null {
  if (!isBrowser) return null;
  const stored = sessionStorage.getItem(SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as DropCreationSessionData;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function clearDropCreationSession(): void {
  if (!isBrowser) return;
  sessionStorage.removeItem(SESSION_KEY);
}


