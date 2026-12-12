'use client';

import { useEffect, useState } from 'react';

const TICK_MS = 1000;

function secondsBetween(isoDate: string | null, now: number): number {
  if (!isoDate) {
    return 0;
  }
  return Math.max(0, Math.ceil((new Date(isoDate).getTime() - now) / TICK_MS));
}

export function useResendCountdown(availableAt: string | null): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [availableAt]);

  return secondsBetween(availableAt, now);
}

export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
