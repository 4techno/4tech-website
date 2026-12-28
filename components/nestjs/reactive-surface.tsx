'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Move prepainted lighting instead of repainting gradients on every frame. */
export default function ReactiveSurface({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = matchMedia('(pointer: coarse), (max-width: 700px)');
    const layers = [...element.querySelectorAll<HTMLElement>('[data-reactive-layer]')];
    let frame = 0, visible = false, last = 0;
    let x = 0, y = 0, tx = 0, ty = 0;
    let bounds = element.getBoundingClientRect(), needsBounds = true;
    const draw = (time: number) => {
      frame = 0;
      if (!visible || document.hidden || motion.matches) return;
      const blend = 1 - Math.exp(-(last ? Math.min(time - last, 48) : 16.7) / 95);
      last = time;
      x += (tx - x) * blend; y += (ty - y) * blend;
      layers.forEach(layer => { layer.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${layer.dataset.reactiveRotate || 0}deg)`; });
      if (Math.abs(tx - x) + Math.abs(ty - y) > .15) frame = requestAnimationFrame(draw);
      else last = 0;
    };
    const schedule = () => { if (!frame && visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(draw); };
    const move = (event: PointerEvent) => {
      if (motion.matches || !visible) return;
      if (needsBounds) { bounds = element.getBoundingClientRect(); needsBounds = false; }
      tx = (Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)) - .5) * 56;
      ty = (Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)) - .5) * 42;
      schedule();
    };
    const scroll = () => {
      needsBounds = true;
      if (coarse.matches && visible && !motion.matches) {
        bounds = element.getBoundingClientRect(); needsBounds = false;
        const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
        tx = Math.sin(progress * Math.PI * 2) * 20; ty = (progress - .5) * 48; schedule();
      }
    };
    const reset = () => { tx = 0; ty = 0; schedule(); };
    const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0; };
    const preferences = () => { stop(); if (motion.matches) layers.forEach(layer => layer.style.removeProperty('transform')); else scroll(); };
    const visibility = () => { if (document.hidden) stop(); else scroll(); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) scroll(); else stop(); }, { rootMargin: '50px' });
    const resize = new ResizeObserver(scroll);
    observer.observe(element); resize.observe(element);
    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerdown', move, { passive: true });
    element.addEventListener('pointerleave', reset);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    motion.addEventListener('change', preferences);
    return () => {
      stop(); observer.disconnect(); resize.disconnect();
      element.removeEventListener('pointermove', move); element.removeEventListener('pointerdown', move); element.removeEventListener('pointerleave', reset);
      window.removeEventListener('scroll', scroll); window.removeEventListener('resize', scroll);
      document.removeEventListener('visibilitychange', visibility); motion.removeEventListener('change', preferences);
      layers.forEach(layer => layer.style.removeProperty('transform'));
    };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
