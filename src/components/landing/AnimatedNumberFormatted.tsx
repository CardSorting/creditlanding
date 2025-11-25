'use client';

import { useCountUp } from '../../hooks/useCountUp';

interface AnimatedNumberFormattedProps {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
  formatFn: (value: number) => string;
}

export function AnimatedNumberFormatted({
  value,
  suffix = '',
  duration = 2000,
  className = '',
  formatFn,
}: AnimatedNumberFormattedProps) {
  const { ref, count } = useCountUp({
    end: value,
    duration,
    decimals: 0,
    prefix: '',
    suffix: '',
    startOnView: true,
  });

  // Parse the count value to format it
  const numericCount = parseFloat(count.toString());
  const formattedValue = formatFn(numericCount) + suffix;

  return (
    <span ref={ref} className={className}>
      {formattedValue}
    </span>
  );
}

