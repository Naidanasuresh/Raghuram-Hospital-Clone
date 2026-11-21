import React, { useEffect, useRef, useState } from 'react';

/**
 * AnimatedCounter
 * Smoothly counts up from `from` to `to` over `duration` milliseconds,
 * ensuring each intermediate number is visibly animated.
 */
export const AnimatedCounter = ({
  from = 0,
  to = 15,
  duration = 1300,
  delay = 250,
  suffix = '',
  prefix = ''
}) => {
  const [displayValue, setDisplayValue] = useState(from);
  const elementRef = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    let animationFrameId;
    let startTimestamp = null;
    let delayTimeout;

    const startCounting = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const elapsed = timestamp - startTimestamp;
        const progress = Math.min(elapsed / duration, 1);

        // Smooth ease-out cubic curve: 1 - (1 - progress)^3
        // Starts smoothly, ticks through every number, and decelerates into the target
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.round(from + (to - from) * easeOut);

        setDisplayValue(currentVal);

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(step);
        } else {
          setDisplayValue(to);
        }
      };

      animationFrameId = requestAnimationFrame(step);
    };

    // Use IntersectionObserver with fallback to immediate timeout
    let observer;
    if (typeof IntersectionObserver !== 'undefined' && elementRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && !hasAnimated.current) {
            delayTimeout = setTimeout(startCounting, delay);
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(elementRef.current);
    } else {
      delayTimeout = setTimeout(startCounting, delay);
    }

    return () => {
      if (delayTimeout) clearTimeout(delayTimeout);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (observer) observer.disconnect();
    };
  }, [from, to, duration, delay]);

  return (
    <span ref={elementRef} className="inline-block tabular-nums">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
};

export default AnimatedCounter;
