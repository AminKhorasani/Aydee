import { redirect } from 'next/navigation';
import ActionForm from '@/components/admin/ActionForm';
import { Field } from '@/components/admin/ui';
import { isAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { Wordmark } from '@/components/Logo';
import { loginAction } from '../actions';

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin');
  const s = getSettings();
  return (
    <div className="adm-login" dir="rtl" lang="fa">
      <div className="box adm">
        <div className="logo"><Wordmark title={s.brand} /></div>
        <p>ورود به پنل مدیریت</p>
        <ActionForm action={loginAction} submitLabel="ورود">
          <Field label="رمز عبور">
            <input type="password" name="password" autoComplete="current-password" autoFocus required dir="ltr" />
          </Field>
        </ActionForm>
      </div>
    </div>
  );
}
