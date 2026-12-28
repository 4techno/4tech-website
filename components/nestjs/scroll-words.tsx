'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import styles from './scroll-words.module.css';

export default function ScrollWords({ children, className = '', staggerMs = 35 }: { children: string; className?: string; staggerMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    element.dataset.reveal = 'waiting';
    const reveal = () => { element.dataset.reveal = 'visible'; };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { reveal(); observer.disconnect(); }
    }, { threshold: .1, rootMargin: '0px 0px -16px 0px' });
    observer.observe(element);
    motion.addEventListener('change', reveal);
    return () => { observer.disconnect(); motion.removeEventListener('change', reveal); };
  }, []);
  return <span ref={ref} className={`${styles.words} ${className}`}>
    {children.trim().split(/\s+/).map((word, index) => <span key={`${word}-${index}`} style={{ '--word-delay': `${Math.min(index * staggerMs, 650)}ms` } as CSSProperties}>{word}{' '}</span>)}
  </span>;
}
