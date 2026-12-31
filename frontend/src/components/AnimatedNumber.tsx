import React, { useEffect, useState } from 'react';

type AnimatedNumberProps = {
  value: number | string | null | undefined;
  format?: (value: number) => string;
  decimals?: number;
  suffix?: string;
};

export default function AnimatedNumber({ value, format, decimals = 0, suffix = '' }: AnimatedNumberProps) {
  const target = Number(value);
  const safeTarget = Number.isFinite(target) ? target : 0;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;
    let start = 0;
    const duration = 1000;
    setCurrent(0);
    const tick = (now: number) => {
      if (!start) start = now;
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(safeTarget * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [safeTarget]);

  const rounded = Number(current.toFixed(decimals));
  return <>{format ? format(rounded) : rounded.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</>;
}
