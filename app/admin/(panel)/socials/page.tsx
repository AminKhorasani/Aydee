import ActionForm from '@/components/admin/ActionForm';
import ConfirmSubmit from '@/components/admin/ConfirmSubmit';
import { Check, Field, Flash, PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { listSocials } from '@/lib/data';
import { buildLink, PLATFORMS, type Channel } from '@/lib/social';
import { deleteSocialAction, saveSocialAction } from '../../actions';

function ChannelForm({ channel }: { channel?: Channel }) {
  const link = channel ? buildLink(channel.platform, channel.value) : '';
  return (
    <div className="adm-card">
      {!channel && <h2>افزودن راه سفارش</h2>}
      <ActionForm
        action={saveSocialAction}
        className="adm-rowform"
        submitLabel={channel ? 'ذخیره' : 'افزودن'}
        extra={
          channel &&
          (link ? (
            <a href={link} target="_blank" rel="noopener noreferrer" className="adm-btn" dir="ltr">
              {link.replace(/^https?:\/\//, '')} ↗
            </a>
          ) : (
            <span className="adm-muted">با این مقدار لینکی ساخته نمی‌شود؛ نشانی را بررسی کنید.</span>
          ))
        }
      >
        <input type="hidden" name="id" value={channel?.id ?? ''} />
        <Field label="نوع">
          <select name="platform" defaultValue={channel?.platform ?? 'telegram'}>
            {Object.entries(PLATFORMS).map(([key, p]) => (
              <option key={key} value={key}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="نام کاربری / شماره / لینک" hint={channel ? PLATFORMS[channel.platform].hint : 'تلگرام، بله، اینستاگرام: نام کاربری بدون @ — واتساپ: شماره با کد کشور (989…)'}>
          <input name="value" defaultValue={channel?.value} dir="ltr" required />
        </Field>
        <Field label="عنوان دکمه" hint="اختیاری؛ مثلاً «تلگرام (پشتیبانی)»">
          <input name="label" defaultValue={channel?.label} />
        </Field>
        <Field label="ترتیب">
          <input name="sort_order" type="number" defaultValue={channel?.sort_order ?? 0} dir="ltr" />
        </Field>
        <div className="checks">
          <Check name="active" label="فعال (در سایت دیده شود)" defaultChecked={channel ? !!channel.active : true} />
          <Check name="for_orders" label="جزو دکمه‌های سفارشِ هر کار باشد" defaultChecked={channel ? !!channel.for_orders : true} />
        </div>
      </ActionForm>
      {channel && (
        <form action={deleteSocialAction} style={{ marginTop: 10 }}>
          <input type="hidden" name="id" value={channel.id} />
          <ConfirmSubmit message="این راه سفارش حذف شود؟">حذف</ConfirmSubmit>
        </form>
      )}
    </div>
  );
}

export default async function SocialsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const channels = listSocials({ includeInactive: true });
  const placeholders = channels.some((c) => /^your_|^98912000000/.test(c.value));

  return (
    <>
      <PageHead title="راه‌های سفارش و شبکه‌های اجتماعی" />
      <Flash code={ok} />
      {placeholders && (
        <div className="adm-alert warn">
          نشانی‌های زیر نمونه‌اند. نام کاربری و شماره‌های واقعی خودتان را بگذارید تا دکمه‌های سفارش به اکانت شما وصل شوند.
        </div>
      )}
      <p className="adm-muted" style={{ marginBottom: 14 }}>
        اولین مورد فعال، دکمهٔ اصلی (پررنگ) صفحهٔ هر کار می‌شود. تلگرام و واتساپ با متن آمادهٔ سفارش باز می‌شوند؛ برای بله،
        ایتا، روبیکا و اینستاگرام، متن سفارش کپی می‌شود تا مشتری در گفتگو بچسباند.
      </p>
      {channels.map((c) => (
        <ChannelForm key={c.id} channel={c} />
      ))}
      <ChannelForm />
    </>
  );
}
