'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lets an overlay play its exit animation without changing how the parent works.
 * requestClose() hides the overlay (AnimatePresence plays the exit). When the exit has finished,
 * the parent's own onClose runs exactly as before. If the parent keeps the overlay open anyway
 * (for example it ignores close while busy), the overlay simply springs back in.
 */
export function useAnimatedClose(onClose: () => void) {
  const [isOpen, setIsOpen] = useState(true);
  const latest = useRef(onClose);
  useEffect(() => { latest.current = onClose; }, [onClose]);
  const requestClose = useCallback(() => setIsOpen(false), []);
  const onExitComplete = useCallback(() => {
    latest.current();
    setIsOpen(true);
  }, []);
  return { isOpen, requestClose, onExitComplete };
}
