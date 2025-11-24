import { useCallback, useRef } from 'react';

/**
 * Hook that returns a throttled version of a callback function
 * Uses requestAnimationFrame for smooth throttling
 */
export function useThrottledCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = 16 // ~60fps default
): T {
  const lastRun = useRef<number>(0);
  const rafId = useRef<number | null>(null);

  return useCallback(
    ((...args: Parameters<T>) => {
      const now = Date.now();
      
      if (now - lastRun.current >= delay) {
        lastRun.current = now;
        callback(...args);
      } else {
        if (rafId.current === null) {
          rafId.current = requestAnimationFrame(() => {
            lastRun.current = Date.now();
            callback(...args);
            rafId.current = null;
          });
        }
      }
    }) as T,
    [callback, delay]
  );
}

