'use client';

import { useCountUp } from '../../hooks/useCountUp';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 2000,
  className = '',
}: AnimatedNumberProps) {
  const { ref, count } = useCountUp({
    end: value,
    duration,
    decimals,
    prefix,
    suffix,
    startOnView: true,
  });

  return (
    <span ref={ref} className={className}>
      {count}
    </span>
  );
}

