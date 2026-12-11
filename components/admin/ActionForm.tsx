'use client';

import { useState, useTransition } from 'react';
import type { FormState } from '@/app/admin/actions';

/**
 * Form wrapper for admin server actions. Submits by hand (rather than via the
 * `action` prop) so that a validation error does not wipe what was typed.
 */
export default function ActionForm({
  action,
  children,
  className = '',
  submitLabel = 'ذخیره',
  extra,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string;
  extra?: React.ReactNode;
}) {
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setError('');
        startTransition(async () => {
          try {
            const result = await action(null, fd);
            if (result?.error) setError(result.error);
          } catch (err) {
            // A successful action ends in redirect(), which surfaces here as a thrown navigation signal.
            const digest = err && typeof err === 'object' && 'digest' in err ? String(err.digest) : '';
            if (digest.startsWith('NEXT_REDIRECT')) throw err;
            setError('ذخیره نشد. اگر چند عکس بزرگ فرستاده‌اید، تعدادشان را کمتر کنید و دوباره امتحان کنید.');
          }
        });
      }}
    >
      {error && (
        <div className="adm-alert err" role="alert">
          {error}
        </div>
      )}
      {children}
      <div className="adm-actions">
        <button className="adm-btn primary" disabled={pending}>
          {pending ? 'در حال ذخیره…' : submitLabel}
        </button>
        {extra}
      </div>
    </form>
  );
}
