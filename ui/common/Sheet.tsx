'use client';

import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { backdropVariants, dialogPop, shouldDismiss, sheetSide, sheetUp } from '../theme/motion';
import s from './common.module.css';
import { Stagger } from './Stagger';
import { useAnimatedClose } from './useAnimatedClose';

export type SheetProps = {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** 'right' docks to the right edge on wide screens (cart). Default: centred (item options). */
  placement?: 'center' | 'right';
};

const WIDE_QUERY = '(min-width: 48rem)';

/**
 * Reads the media query synchronously (useSyncExternalStore) so the very first render already knows the
 * viewport. A useState(false) + effect version picked the phone animation (slide up from y:100%) on the first
 * render, then swapped variants after mount; Framer does not re-run an animation that is already at "show",
 * so on desktop the panel stayed parked below the screen and only the blurred overlay was visible.
 * Sheets are only mounted after a user action, so there is no server render to disagree with.
 */
function useIsWide() {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(WIDE_QUERY);
      mq.addEventListener('change', notify);
      return () => mq.removeEventListener('change', notify);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}

/**
 * Bottom sheet on phones (springs up, drag the top to dismiss), dialog or side panel on wide screens.
 * The effect below is purely presentational: lock page scroll while open, move focus in, put it back on close.
 */
export function Sheet(p: SheetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useDragControls();
  const isWide = useIsWide();
  const { isOpen, requestClose, onExitComplete } = useAnimatedClose(p.onClose);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      before?.focus?.();
    };
  }, []);
  const right = p.placement === 'right';
  const axis: 'x' | 'y' | undefined = !isWide ? 'y' : right ? 'x' : undefined;
  const variants = !isWide ? sheetUp : right ? sheetSide : dialogPop;
  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {isOpen ? (
        <motion.div
          key="overlay"
          className={`${s.sheetOverlay} ${right ? s.sheetOverlayRight : ''}`}
          data-lenis-prevent
          variants={backdropVariants}
          initial="hidden"
          animate="show"
          exit="exit"
          onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose(); }}
        >
          <motion.div
            key={isWide ? 'wide' : 'narrow'}
            ref={ref}
            tabIndex={-1}
            className={`${s.sheet} ${right ? s.sheetRight : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={p.title}
            onKeyDown={(e) => { if (e.key === 'Escape') requestClose(); }}
            variants={variants}
            drag={axis}
            dragControls={controls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
            dragElastic={axis === 'x' ? { left: 0, right: 0.5 } : { top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => {
              if (axis === 'y' && shouldDismiss(info.offset.y, info.velocity.y)) requestClose();
              if (axis === 'x' && shouldDismiss(info.offset.x, info.velocity.x)) requestClose();
            }}
          >
            <div className={s.sheetHead} onPointerDown={(e) => { if (axis) controls.start(e); }}>
              <span className={s.grabber} aria-hidden="true" />
              <h2 className={s.sheetTitle}>{p.title}</h2>
              <button type="button" className={s.sheetClose} onClick={requestClose} onPointerDown={(e) => e.stopPropagation()} aria-label={p.closeLabel}>×</button>
            </div>
            <Stagger className={s.sheetBody}>{p.children}</Stagger>
            {p.footer ? <div className={s.sheetFoot}>{p.footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
