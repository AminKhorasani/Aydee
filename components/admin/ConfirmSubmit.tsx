'use client';

/** Submit button that asks before running a destructive action. */
export default function ConfirmSubmit({
  children,
  message,
  className = 'adm-btn danger small',
}: {
  children: React.ReactNode;
  message: string;
  className?: string;
}) {
  return (
    <button
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
