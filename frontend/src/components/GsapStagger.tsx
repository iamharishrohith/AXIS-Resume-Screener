'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface GsapStaggerProps {
  children: React.ReactNode;
  selector?: string;
  stagger?: number;
  duration?: number;
  yOffset?: number;
  delay?: number;
  className?: string;
}

export function GsapStagger({
  children,
  selector = '.gsap-item',
  stagger = 0.08,
  duration = 0.6,
  yOffset = 16,
  delay = 0.1,
  className = '',
}: GsapStaggerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const elements = containerRef.current.querySelectorAll(selector);
    if (!elements || elements.length === 0) return;

    gsap.fromTo(
      elements,
      {
        opacity: 0,
        y: yOffset,
      },
      {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        delay,
        ease: 'power3.out',
        clearProps: 'all',
      }
    );
  }, [children, selector, stagger, duration, yOffset, delay]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
