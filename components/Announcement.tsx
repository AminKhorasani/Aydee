'use client';

import { useEffect, useState } from 'react';

/** Top bar that cycles through the announcement lines, one at a time. */
export default function Announcement({ items }: { items: string[] }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    if (items.length < 2) return;
    let swap: ReturnType<typeof setTimeout>;
    const timer = setInterval(() => {
      setShown(false);
      swap = setTimeout(() => {
        setIndex((i) => (i + 1) % items.length);
        setShown(true);
      }, 500);
    }, 4500);
    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, [items.length]);

  if (!items.length) return null;
  return (
    <div className="ann">
      <span style={{ opacity: shown ? 1 : 0 }}>{items[index % items.length]}</span>
    </div>
  );
}
