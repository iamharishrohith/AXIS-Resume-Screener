'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface NumberTickerProps {
  value: number;
  direction?: 'up' | 'down';
  delay?: number;
  duration?: number;
  className?: string;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export function NumberTicker({
  value,
  duration = 1.2,
  delay = 0,
  className = '',
  decimals = 0,
  prefix = '',
  suffix = '',
}: NumberTickerProps) {
  const [displayValue, setDisplayValue] = useState<number>(0);
  const targetRef = useRef({ val: 0 });

  useEffect(() => {
    targetRef.current.val = 0;
    const anim = gsap.to(targetRef.current, {
      val: value,
      duration,
      delay,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayValue(targetRef.current.val);
      },
    });

    return () => {
      anim.kill();
    };
  }, [value, duration, delay]);

  return (
    <span className={`inline-block font-mono tracking-tight tabular-nums ${className}`}>
      {prefix}
      {displayValue.toFixed(decimals)}
      {suffix}
    </span>
  );
}
