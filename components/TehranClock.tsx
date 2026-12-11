'use client';

import { useEffect, useState } from 'react';

const format = () =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit' }).format(new Date());

/** Current time in the atelier's city. Rendered after mount to avoid a hydration mismatch. */
export default function TehranClock() {
  const [time, setTime] = useState('');
  useEffect(() => {
    setTime(format());
    const timer = setInterval(() => setTime(format()), 20_000);
    return () => clearInterval(timer);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}
