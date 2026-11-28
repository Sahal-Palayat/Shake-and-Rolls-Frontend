'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import s from './blobs.module.css';
import { driftTransition } from './motion';

/** Two soft blobs (orange-soft, cream) and a tiny hint of teal drift very slowly behind the content.
 *  Soft edges come from a radial gradient, so nothing is blurred at runtime. Transform only. */
export function Blobs() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const slow = useTransform(scrollY, [0, 1600], [0, -28]);
  const slower = useTransform(scrollY, [0, 1600], [0, -14]);
  const drift = (seconds: number, x: number, y: number) => (reduce ? undefined : { animate: { x: [0, x], y: [0, y] }, transition: driftTransition(seconds) });
  return (
    <div className={s.layer} aria-hidden="true">
      <motion.div className={`${s.wrap} ${s.a}`} style={reduce ? undefined : { y: slow }}>
        <motion.div className={s.blob} {...drift(26, 36, 24)} />
      </motion.div>
      <motion.div className={`${s.wrap} ${s.b}`} style={reduce ? undefined : { y: slower }}>
        <motion.div className={s.blob} {...drift(30, -32, -20)} />
      </motion.div>
      <motion.div className={`${s.wrap} ${s.c}`} style={reduce ? undefined : { y: slow }}>
        <motion.div className={s.blob} {...drift(22, 20, -28)} />
      </motion.div>
    </div>
  );
}
