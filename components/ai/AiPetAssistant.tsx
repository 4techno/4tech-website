'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionPreferences } from '@/components/motion-preferences';
import { OPEN_COPILOT_EVENT } from './ai-copilot-events';
import WalleAvatar from './WalleAvatar';
import styles from './AiPetAssistant.module.css';

export type CompanionState = 'idle' | 'thinking' | 'success' | 'sleep' | 'error';
const EngineeringHud = dynamic(() => import('./AiPetHud'), { ssr: false });

const EMOTES = [
  { icon: '[01]', text: 'PLAN A SYSTEM' },
  { icon: '[02]', text: 'EXPLORE THE TOOLS' },
  { icon: '[03]', text: 'DRAFT A PROJECT BRIEF' },
  { icon: '[04]', text: 'DISCUSS A REQUIREMENT' },
];

export function ProbeAvatar({ compact = false }: { compact?: boolean }) {
  return <WalleAvatar compact={compact} />;
}

export default function AiPetAssistant() {
  const [open, setOpen] = useState(false);
  const [isRemoved, setIsRemoved] = useState(false);
  const [prefill, setPrefill] = useState('');
  const [state, setState] = useState<CompanionState>('idle');
  const [pageVisible, setPageVisible] = useState(true);
  const [gaze, setGaze] = useState({ pupilX: 0, pupilY: 0, headTilt: 0, headPitch: 0 });
  
  // Emote system state
  const [currentEmote, setCurrentEmote] = useState<{ icon: string; text: string } | null>({
    icon: '[AI]',
    text: 'ENGINEERING ASSISTANT',
  });
  const [emoteVisible, setEmoteVisible] = useState(true);
  const emoteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { reduced, paused } = useMotionPreferences();
  const motionPaused = !pageVisible || reduced || paused;
  const launcher = useRef<HTMLButtonElement>(null);
  const springNode = useRef<HTMLSpanElement>(null);
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Trigger emote
  const triggerEmote = useCallback((customEmote?: { icon: string; text: string }) => {
    if (emoteTimer.current) clearTimeout(emoteTimer.current);
    const next = customEmote || EMOTES[Math.floor(Math.random() * EMOTES.length)];
    setCurrentEmote(next);
    setEmoteVisible(true);
    emoteTimer.current = setTimeout(() => {
      setEmoteVisible(false);
    }, 3500);
  }, []);

  useEffect(() => {
    setIsRemoved(false);
    // Initial friendly greeting
    triggerEmote({ icon: '[AI]', text: 'READY TO ASSIST' });
    
    // Periodic idle emote every 12 seconds
    const interval = setInterval(() => {
      if (!open && !document.hidden) {
        triggerEmote();
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [open, triggerEmote]);

  const removePet = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsRemoved(true);
    setOpen(false);
  }, []);

  const wake = useCallback(() => {
    setState((current) => (current === 'sleep' ? 'idle' : current));
  }, []);

  const changeState = useCallback((next: CompanionState) => {
    if (successTimer.current) clearTimeout(successTimer.current);
    setState(next);
    if (next === 'success') {
      triggerEmote({ icon: '★', text: 'SUCCESS!' });
      successTimer.current = setTimeout(() => {
        setState('idle');
      }, 2800);
    }
  }, [triggerEmote]);

  const close = useCallback(() => {
    setOpen(false);
    setPrefill('');
    changeState('idle');
    wake();
  }, [changeState, wake]);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const value = (event as CustomEvent<{ prompt?: unknown }>).detail?.prompt;
      setPrefill(typeof value === 'string' ? value.slice(0, 6000) : '');
      setIsRemoved(false);
      setOpen(true);
      wake();
    };
    const visibility = () => setPageVisible(!document.hidden);
    visibility();
    wake();
    window.addEventListener(OPEN_COPILOT_EVENT, onOpen);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener(OPEN_COPILOT_EVENT, onOpen);
      document.removeEventListener('visibilitychange', visibility);
      if (successTimer.current) clearTimeout(successTimer.current);
      if (emoteTimer.current) clearTimeout(emoteTimer.current);
    };
  }, [wake]);

  // Pointer tracking for Wall-E gaze and head tilt
  useEffect(() => {
    const node = springNode.current;
    if (!node || open || motionPaused || state === 'sleep') return;

    const pointer = (e: PointerEvent | MouseEvent) => {
      const rect = node.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy);

      if (dist > 1) {
        const maxPupil = 4.2;
        const pupilDist = Math.min(dist / 40, maxPupil);
        const angle = Math.atan2(dy, dx);
        const px = Number((Math.cos(angle) * pupilDist).toFixed(2));
        const py = Number((Math.sin(angle) * pupilDist).toFixed(2));
        const winW = window.innerWidth || 1200;
        const winH = window.innerHeight || 800;
        const tilt = Number(Math.max(-10, Math.min(10, (dx / winW) * 22)).toFixed(2));
        const pitch = Number(Math.max(-6, Math.min(6, (dy / winH) * 12)).toFixed(2));
        setGaze({ pupilX: px, pupilY: py, headTilt: tilt, headPitch: pitch });
      }
    };

    const reset = () => {
      setGaze({ pupilX: 0, pupilY: 0, headTilt: 0, headPitch: 0 });
    };

    window.addEventListener('pointermove', pointer, { passive: true });
    document.addEventListener('pointerleave', reset);

    return () => {
      window.removeEventListener('pointermove', pointer);
      document.removeEventListener('pointerleave', reset);
    };
  }, [open, motionPaused, state]);

  if (isRemoved && !open) return null;

  return (
    <div className={styles.root} data-state={state} data-paused={motionPaused || undefined}>
      <div className={styles.launcherWrap} hidden={open}>
        {/* Dynamic Emote Speech Bubble */}
        {emoteVisible && currentEmote && (
          <div className={styles.emoteBubble}>
            <span className={styles.emoteIcon}>{currentEmote.icon}</span>
            <span>{currentEmote.text}</span>
          </div>
        )}

        {/* Clean, borderless Wall-E Avatar Button */}
        <button
          ref={launcher}
          type="button"
          className={styles.launcher}
          onPointerEnter={() => {
            wake();
            triggerEmote({ icon: '[AI]', text: 'HOW CAN I HELP?' });
          }}
          onClick={() => {
            wake();
            triggerEmote();
            setOpen(true);
          }}
          aria-label="WALL·E engineering companion"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <span ref={springNode} className={styles.probeMount}>
            <WalleAvatar
              pupilX={gaze.pupilX}
              pupilY={gaze.pupilY}
              headTilt={gaze.headTilt}
              headPitch={gaze.headPitch}
              state={state}
            />
          </span>
        </button>

        {/* Optional discrete remove button on hover */}
        <button
          type="button"
          className={styles.removePetBtn}
          onClick={removePet}
          title="Dismiss WALL·E"
          aria-label="Dismiss WALL·E"
        >
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {open && (
        <EngineeringHud
          initialPrompt={prefill}
          onClose={close}
          onRemovePet={removePet}
          onStateChange={changeState}
          launcherRef={launcher}
        />
      )}
    </div>
  );
}
