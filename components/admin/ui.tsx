// Small presentational helpers shared by the admin pages.

/** Admin-side names for the statuses (the site itself shows the English ones). */
export const STATUS_FA: Record<string, string> = {
  available: 'موجود (Available)',
  made_to_order: 'ساخت به سفارش (Made to order)',
  one_of_a_kind: 'تک‌نسخه (One of a kind)',
  sold: 'فروخته شد (Sold)',
};

const MESSAGES: Record<string, string> = {
  saved: 'ذخیره شد.',
  deleted: 'حذف شد.',
  password: 'رمز عبور عوض شد.',
};

export function Flash({ code }: { code?: string }) {
  const text = code ? MESSAGES[code] : '';
  return text ? <div className="adm-alert ok">{text}</div> : null;
}

export function Field({
  label,
  hint,
  wide = false,
  children,
}: {
  label: string;
  hint?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`adm-field${wide ? ' wide' : ''}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="adm-check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="adm-head">
      <h1>{title}</h1>
      <div className="adm-head-actions">{children}</div>
    </div>
  );
}
