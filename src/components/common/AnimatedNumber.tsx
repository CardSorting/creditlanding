import { useEffect, useRef, useState } from "react";

export function AnimatedNumber({ 
  value, 
  suffix = "", 
  prefix = "", 
  duration = 1500,
  decimals = 0,
  className = "",
}: { 
  value: number | string; 
  suffix?: string; 
  prefix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const targetValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) || 0 : value;
  const isPercentage = typeof value === 'string' && value.includes('%');
  const isKFormat = typeof value === 'string' && value.includes('K');
  const isPlusFormat = typeof value === 'string' && value.includes('+');
  const ref = useRef<HTMLDivElement>(null);
  const velocityRef = useRef(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVisible) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number | null = null;
    let lastTime: number | null = null;
    let animationFrame: number;
    let current = 0;
    velocityRef.current = 0;

    const spring = {
      tension: 0.15,
      friction: 0.8,
      mass: 1
    };

    const animate = (currentTime: number) => {
      if (startTime === null) {
        startTime = currentTime;
        lastTime = currentTime;
      }
      
      const deltaTime = Math.min((currentTime - (lastTime || currentTime)) / 1000, 0.02);
      lastTime = currentTime;
      
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (progress < 0.8) {
        const easeProgress = 1 - Math.pow(1 - progress / 0.8, 3);
        current = targetValue * easeProgress;
      } else {
        const springForce = (targetValue - current) * spring.tension;
        const damping = velocityRef.current * spring.friction;
        const acceleration = (springForce - damping) / spring.mass;
        velocityRef.current += acceleration * deltaTime * 60;
        current += velocityRef.current * deltaTime * 60;
      }

      current = Math.min(current, targetValue);
      setDisplayValue(current);

      if (progress < 1 || Math.abs(targetValue - current) > 0.01) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setDisplayValue(targetValue);
        if (ref.current) {
          ref.current.classList.add('completed');
          setTimeout(() => {
            if (ref.current) {
              ref.current.classList.remove('completed');
            }
          }, 600);
        }
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isVisible, targetValue, duration]);

  const formatValue = (val: number): string => {
    const shouldFormatK = isKFormat || (typeof value === 'string' && value.includes('K')) || (targetValue >= 1000 && suffix.includes('K'));
    
    if (shouldFormatK) {
      if (targetValue >= 1000) {
        return `${(val / 1000).toFixed(decimals)}K`;
      }
      return `${val.toFixed(decimals)}K`;
    }
    if (isPercentage || (typeof value === 'string' && value.includes('%'))) {
      return `${Math.round(val)}%`;
    }
    if (decimals > 0) {
      return val.toFixed(decimals);
    }
    const rounded = Math.round(val);
    return rounded.toLocaleString('en-US');
  };

  return (
    <div ref={ref} className={`animated-number ${className}`}>
      {prefix}
      <span className="number-value">{formatValue(displayValue)}</span>
      {suffix || (isPlusFormat ? '+' : '')}
    </div>
  );
}

