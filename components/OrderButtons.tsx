'use client';

import { useState } from 'react';
import { buildLink, PLATFORMS, type Platform } from '@/lib/social';
import SocialIcon from './SocialIcon';

type Item = { id: number; platform: Platform; label: string; value: string };

const PLAIN: Platform[] = ['phone', 'link'];

/**
 * One button per messaging channel. Telegram / WhatsApp open with the order
 * message already typed; for the others the message is copied to the clipboard
 * so the visitor can paste it into the chat.
 */
export default function OrderButtons({ channels, message }: { channels: Item[]; message: string }) {
  const [note, setNote] = useState('');

  const usable = channels
    .map((c) => ({ ...c, href: buildLink(c.platform, c.value, message) }))
    .filter((c) => c.href);

  if (!usable.length) {
    return <p className="order-note">Ordering channels have not been set up yet.</p>;
  }

  return (
    <div className="order-btns">
      <p className="order-lead">Order or enquire</p>
      {usable.map((c, i) => {
        const label = c.label || PLATFORMS[c.platform].label;
        const needsCopy = !PLATFORMS[c.platform].prefill && !PLAIN.includes(c.platform);
        return (
          <a
            key={c.id}
            className={`order-btn${i === 0 ? ' primary' : ''}`}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (!needsCopy) return;
              navigator.clipboard
                ?.writeText(message)
                .then(() => setNote('The details of this piece were copied. Paste them into the chat and send.'))
                .catch(() => {});
            }}
          >
            <SocialIcon platform={c.platform} />
            <span>{PLAIN.includes(c.platform) ? label : `Order on ${label}`}</span>
            <span className="arrow">→</span>
          </a>
        );
      })}
      <p className="order-note" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
