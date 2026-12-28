'use client';

import { useEffect, useRef, type RefObject } from 'react';

/** Native sticky scrolling. No wheel/touch interception; reduced motion stays in normal flow. */
export function useScrollSequence(ref: RefObject<HTMLElement | null>, onProgress: (progress: number, enabled: boolean) => void) {
  const callback = useRef(onProgress);
  useEffect(() => { callback.current = onProgress; });
  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, visible = true;
    const update = () => {
      frame = 0;
      if (document.hidden) return;
      const enabled = !motion.matches && innerHeight >= 500;
      track.dataset.sequence = enabled ? 'active' : 'static';
      if (!visible && enabled) return;
      const bounds = track.getBoundingClientRect();
      const range = Math.max(1, track.offsetHeight - innerHeight);
      const progress = Math.max(0, Math.min(1, -bounds.top / range));
      callback.current(enabled ? progress : 1, enabled);
    };
    const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule(); }, { rootMargin: '100px' });
    observer.observe(track); schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    motion.addEventListener('change', schedule); document.addEventListener('visibilitychange', schedule);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); motion.removeEventListener('change', schedule); document.removeEventListener('visibilitychange', schedule); delete track.dataset.sequence; };
  }, [ref]);
}
