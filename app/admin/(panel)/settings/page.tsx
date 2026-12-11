import { Fragment } from 'react';
import ActionForm from '@/components/admin/ActionForm';
import { Check, Field, Flash, PageHead } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { getSettings, listProducts, type SettingKey } from '@/lib/data';
import { thumb } from '@/lib/format';
import { changePasswordAction, saveSettingsAction } from '../../actions';

type Input = { key: SettingKey; label: string; hint?: string; rows?: number; ltr?: boolean; wide?: boolean };

const SECTIONS: { title: string; note?: string; fields: Input[] }[] = [
  {
    title: 'برند',
    fields: [
      { key: 'brand', label: 'نام برند', hint: 'در عنوان مرورگر و پایین صفحه. (خودِ لوگو یک فایل ثابت است و با این نام عوض نمی‌شود.)' },
      { key: 'tagline', label: 'شعار کوتاه' },
      { key: 'city', label: 'شهر', hint: 'کنار ساعت، در پایین صفحه.' },
      { key: 'announcement', label: 'نوار اعلان بالای سایت', hint: 'هر خط یک پیام است و پیام‌ها به نوبت نمایش داده می‌شوند. برای حذف نوار، خالی بگذارید.', rows: 3, wide: true },
    ],
  },
  {
    title: 'صفحهٔ اول — بخش بالایی',
    fields: [
      { key: 'hero_title', label: 'تیتر اصلی', hint: 'هر عبارتی که بین دو ستاره بگذارید *like this* ایتالیک و طلایی می‌شود.', wide: true },
      { key: 'hero_text', label: 'متن زیر تیتر', wide: true },
      { key: 'hero_eyebrow', label: 'برچسب کوچک بالای تیتر' },
      { key: 'trust_1', label: 'نوار ویژگی‌ها — ۱' },
      { key: 'trust_2', label: 'نوار ویژگی‌ها — ۲' },
      { key: 'trust_3', label: 'نوار ویژگی‌ها — ۳' },
    ],
  },
  {
    title: 'صفحهٔ اول — نوار تمام‌عرضِ داستان',
    fields: [
      { key: 'story_title', label: 'تیتر', hint: 'عبارت بین دو ستاره *like this* ایتالیک می‌شود.', wide: true },
      { key: 'story_text', label: 'متن', rows: 3, wide: true },
    ],
  },
  {
    title: 'نحوهٔ سفارش',
    fields: [
      { key: 'order_title', label: 'تیتر بخش', wide: true },
      { key: 'order_step_1', label: 'قدم ۱', rows: 2 },
      { key: 'order_step_2', label: 'قدم ۲', rows: 2 },
      { key: 'order_step_3', label: 'قدم ۳', rows: 2 },
      { key: 'message_template', label: 'متن آمادهٔ پیام سفارش', hint: '{title} با نام کار و {link} با لینک صفحهٔ آن جایگزین می‌شود.', rows: 3 },
      { key: 'order_note', label: '«Ordering & delivery» در صفحهٔ هر کار', hint: 'هر مورد در یک خط.', rows: 4 },
      { key: 'care_default', label: 'متن پیش‌فرض «Care»', hint: 'هر مورد در یک خط. برای کارهایی که متن نگهداری جدا ندارند.', rows: 4 },
    ],
  },
  {
    title: 'صفحهٔ The atelier (درباره)',
    fields: [
      { key: 'about_title', label: 'تیتر', wide: true },
      { key: 'about_text', label: 'متن', hint: 'برای پاراگراف جدید یک خط خالی بگذارید. پاراگراف اول درشت‌تر نمایش داده می‌شود.', rows: 9, wide: true },
    ],
  },
  {
    title: 'پایین صفحه و فنی',
    fields: [
      { key: 'footer_note', label: 'جملهٔ پایین صفحه' },
      { key: 'site_url', label: 'نشانی سایت', hint: 'بعد از انتشار، مثل https://example.com — برای لینکِ داخل پیام سفارش. روی لوکال خالی بماند.', ltr: true },
    ],
  },
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireAdmin();
  const { ok } = await searchParams;
  const s = getSettings();
  const pieces = listProducts();

  const imageField = (key: 'hero_image' | 'band_image' | 'about_image', label: string, hint: string) => (
    <Field label={label} hint={hint} wide>
      {s[key] && <img className="adm-preview" src={thumb(s[key])} alt="" />}
      <input type="file" name={`${key}_file`} accept="image/jpeg,image/png,image/webp" />
      {s[key] && <Check name={`${key}_remove`} label="عکس فعلی حذف شود" />}
    </Field>
  );

  return (
    <>
      <PageHead title="تنظیمات سایت" />
      <Flash code={ok} />

      <ActionForm action={saveSettingsAction} className="adm-card" submitLabel="ذخیرهٔ تنظیمات">
        {SECTIONS.map((section, index) => (
          <Fragment key={section.title}>
            <h2>{section.title}</h2>
            <div className="adm-grid">
              {section.fields.map((f) => (
                <Field key={f.key} label={f.label} hint={f.hint} wide={f.wide}>
                  {f.rows ? (
                    <textarea name={f.key} rows={f.rows} defaultValue={s[f.key]} dir={f.ltr ? 'ltr' : undefined} />
                  ) : (
                    <input name={f.key} defaultValue={s[f.key]} dir={f.ltr ? 'ltr' : undefined} />
                  )}
                </Field>
              ))}

              {index === 0 && (
                <Field label="رنگ تأکیدی" hint="رنگ فلش‌ها، شماره‌ها و حالت هاور دکمه‌ها.">
                  <input type="color" name="accent" defaultValue={s.accent} />
                </Field>
              )}
              {index === 1 && (
                <>
                  <Field label="کارِ «زیر نورافکن»" hint="کاری که در صفحهٔ اول، در بخش تیرهٔ «In the spotlight» بزرگ معرفی می‌شود.">
                    <select name="spotlight_id" defaultValue={s.spotlight_id}>
                      <option value="">خودکار (از بین کارهای برگزیده)</option>
                      {pieces.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {imageField('hero_image', 'عکس بالای صفحهٔ اول', 'عکس عمودی؛ کنار تیتر، در نیمهٔ راست صفحه می‌نشیند.')}
                </>
              )}
              {index === 2 && imageField('band_image', 'عکس پس‌زمینهٔ نوار', 'عکس افقی و بزرگ؛ متن سفید روی آن می‌آید، پس عکس تیره‌تر بهتر خوانده می‌شود.')}
              {index === 4 && imageField('about_image', 'عکس صفحهٔ درباره', 'عکس عمودی (۴ به ۵). اگر خالی بماند، عکس یکی از کارهای برگزیده می‌آید.')}
            </div>
          </Fragment>
        ))}
      </ActionForm>

      <ActionForm action={changePasswordAction} className="adm-card" submitLabel="تغییر رمز">
        <h2>رمز عبور پنل</h2>
        <div className="adm-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <Field label="رمز فعلی">
            <input type="password" name="current_password" autoComplete="current-password" dir="ltr" required />
          </Field>
          <Field label="رمز جدید" hint="دست‌کم ۸ نویسه.">
            <input type="password" name="new_password" autoComplete="new-password" dir="ltr" minLength={8} required />
          </Field>
          <Field label="تکرار رمز جدید">
            <input type="password" name="confirm_password" autoComplete="new-password" dir="ltr" minLength={8} required />
          </Field>
        </div>
      </ActionForm>
    </>
  );
}
