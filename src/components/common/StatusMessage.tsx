/**
 * Shared Status Message Component
 * 
 * Generic status message component used by both card and avatar marketplaces.
 * Moved from marketplace-specific folder to shared common folder.
 */

'use client';

interface StatusMessageProps {
  type: 'success' | 'error';
  text: string;
  onDismiss: () => void;
}

export function StatusMessage({ type, text, onDismiss }: StatusMessageProps) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ring-1 ${
        type === 'success'
          ? 'bg-emerald-500/10 text-emerald-100 ring-emerald-500/30'
          : 'bg-red-500/10 text-red-100 ring-red-500/30'
      }`}
    >
      <span>{text}</span>
      <button onClick={onDismiss} aria-label="Dismiss">
        ✕
      </button>
    </div>
  );
}

