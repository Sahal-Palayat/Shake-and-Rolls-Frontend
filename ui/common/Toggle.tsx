'use client';

import { motion } from 'motion/react';
import { useRef } from 'react';
import { spring } from '../theme/motion';
import s from './common.module.css';

export type ToggleProps = {
  label: string;
  isOn: boolean;
  onToggle: (next: boolean) => void;
  isDisabled?: boolean;
  onText?: string;
  offText?: string;
};

/** Switch with a bouncy knob. Click, press Space/Enter, or drag the knob. */
export function Toggle(p: ToggleProps) {
  const didDrag = useRef(false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={p.isOn}
      aria-label={p.label}
      disabled={p.isDisabled}
      className={`${s.toggle} ${p.isOn ? s.on : ''}`}
      onClick={() => {
        if (didDrag.current) { didDrag.current = false; return; } // the drag already decided
        p.onToggle(!p.isOn);
      }}
    >
      <span className={s.track} aria-hidden="true">
        <motion.span
          className={s.thumb}
          layout
          transition={spring.bouncy}
          drag={p.isDisabled ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          whileTap={{ scale: 1.12 }}
          onDragEnd={(_, info) => {
            didDrag.current = true;
            const wantsOn = info.offset.x > 8;
            const wantsOff = info.offset.x < -8;
            if ((wantsOn && !p.isOn) || (wantsOff && p.isOn)) p.onToggle(!p.isOn);
            window.setTimeout(() => { didDrag.current = false; }, 0);
          }}
        />
      </span>
      <span>{p.isOn ? (p.onText ?? 'On') : (p.offText ?? 'Off')}</span>
    </button>
  );
}
