import { useEffect, useState } from 'react';
import { WEDNESDAY } from './content';

/** Next Wednesday window (local time of the visitor): [start, end]. */
function nextWindow(now: Date): [Date, Date] {
  const start = new Date(now);
  start.setHours(WEDNESDAY.startHour, 0, 0, 0);
  const k = (WEDNESDAY.weekday - now.getDay() + 7) % 7;
  start.setDate(now.getDate() + k);
  const end = new Date(start);
  end.setHours(WEDNESDAY.endHour, 0, 0, 0);
  if (k === 0 && now >= end) {
    start.setDate(start.getDate() + 7);
    end.setDate(end.getDate() + 7);
  }
  return [start, end];
}

const pad = (v: number) => String(v).padStart(2, '0');

/** Countdown to the Wednesday window. Shows zeros until mounted so server and browser agree. */
export function useWednesdayCountdown() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return { days: '0', hours: '00', minutes: '00', seconds: '00', isLive: false, statusLabel: WEDNESDAY.openLabel };
  const [start, end] = nextWindow(now);
  const isLive = now >= start && now < end;
  const ms = Math.max(0, (isLive ? end : start).getTime() - now.getTime());
  return {
    days: String(Math.floor(ms / 864e5)),
    hours: pad(Math.floor(ms / 36e5) % 24),
    minutes: pad(Math.floor(ms / 6e4) % 60),
    seconds: pad(Math.floor(ms / 1e3) % 60),
    isLive,
    statusLabel: isLive ? WEDNESDAY.liveLabel : WEDNESDAY.openLabel,
  };
}
