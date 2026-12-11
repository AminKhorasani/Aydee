# Aydee — ویترین جواهرات دست‌ساز

سایت ویترینی انگلیسی‌زبان با پنل مدیریت اختصاصی (فارسی). سفارش‌ها از راه پیام‌رسان‌ها (تلگرام، واتساپ، بله و…) انجام می‌شود.

## اجرا روی لوکال

```bash
npm install
npm run dev
```

- سایت: http://localhost:3000
- پنل مدیریت: http://localhost:3000/admin
- رمز اولیهٔ پنل در فایل `.env.local` (متغیر `ADMIN_PASSWORD`) است. این مقدار فقط بار اولی که دیتابیس ساخته می‌شود خوانده می‌شود؛ بعد از آن رمز را از «تنظیمات سایت» در پنل عوض کنید.

## ساختار

| مسیر | کار |
| --- | --- |
| `app/(site)/` | صفحه‌های سایت: خانه، `/collection`، `/collection/[slug]`، `/piece/[slug]`، `/about` |
| `app/admin/` | پنل مدیریت و اکشن‌های سرور (`actions.ts`) |
| `app/media/` | سرو کردن عکس‌های آپلودشده |
| `components/` | هدر، فوتر، کارت کار، دکمه‌های سفارش، لوگو (`Logo.tsx`) و فرم‌های پنل |
| `lib/` | دیتابیس (SQLite داخلی Node)، ورود ادمین، پردازش عکس، لینک پیام‌رسان‌ها |
| `public/` | فایل‌های لوگو: `logo.svg`، `logo-light.svg`، `monogram.svg` |
| `seed-media/` | عکس‌های نمونه (استوک) که بار اول در سایت گذاشته می‌شوند؛ منبع هر عکس در `CREDITS.md` |
| `data/` | دیتابیس `aydee.db` و پوشهٔ `uploads/` — **همهٔ محتوای سایت این‌جاست؛ از آن نسخهٔ پشتیبان بگیرید** |

برای شروع دوباره با دادهٔ نمونه، سرور را متوقف و پوشهٔ `data/` را پاک کنید.

## نکته‌ها

- Node.js نسخهٔ ۲۲٫۵ یا بالاتر لازم است (برای `node:sqlite`).
- عکس‌های آپلودی به WebP در دو اندازه تبدیل می‌شوند (کامل و اندازهٔ کارت).
- **عکس‌ها و کارهای اولیه نمونه‌اند**: عکس‌ها استوک رایگان از Unsplash هستند، نه کار Aydee، و نام و مشخصات کارها هم ساختگی است. پیش از انتشار عمومی با عکس و مشخصات کارهای واقعی جایگزین شوند.
- در تیترهای صفحهٔ اول، عبارتی که بین دو ستاره نوشته شود (`*like this*`) ایتالیک می‌شود.
- لوگو فایل ثابت است (واژه‌نگارهٔ AYDEE با الماس به‌جای خط وسط A) و با تغییر «نام برند» در تنظیمات عوض نمی‌شود.
- بعد از انتشار روی دامنه، «نشانی سایت» را در تنظیمات پنل وارد کنید تا لینکِ داخل پیام سفارش درست باشد.

## منابع الهام طراحی

agmesnyc.com · rimehgarden.com · byalicelane.com.au · janejujewellery.com · studio-ruang.com · completedworks.com · arianaboussardreifel.com · corali.jewelry · jurijewelry.com

## اجرا روی سرور

سایت روی یک سرور لینوکسی، با یک سرویس systemd و روی یک پورت اختصاصی اجرا می‌شود. نشانی و دسترسی واقعی سرور عمداً در این مخزن نیست (فایل محلی `DEPLOY.local.md`).

| چیز | کجا |
| --- | --- |
| کد و بیلد | `/srv/aydee/app` (کاربر `aydee`) |
| دیتابیس و عکس‌های آپلودی | `/srv/aydee/data` — بیرون از پوشهٔ کد، پس با به‌روزرسانی پاک نمی‌شود |
| تنظیمات محرمانه | `/srv/aydee/app/.env.local` (`ADMIN_PASSWORD`، `DATA_DIR`، `SITE_NOINDEX=1`) |
| Node اختصاصی (نسخهٔ ۲۴) | `/opt/aydee/node` — Node سیستم (۲۰) برای سایت‌های دیگر دست‌نخورده است |
| سرویس | `aydee-next.service` (`systemctl status|restart aydee-next`، لاگ: `journalctl -u aydee-next`) |

به‌روزرسانی سایت روی سرور، از داخل پوشهٔ پروژه:

```bash
rsync -az --delete -e "ssh -p <SSH_PORT>" \
  --exclude node_modules --exclude .next --exclude data --exclude ".env*" --exclude "*.tsbuildinfo" --exclude .DS_Store --exclude next-env.d.ts \
  ./ <USER>@<SERVER>:/srv/aydee/app/
ssh -p <SSH_PORT> <USER>@<SERVER> 'cd /srv/aydee/app && chown -R aydee:aydee . && \
  RUN="runuser -u aydee -- env HOME=/srv/aydee PATH=/opt/aydee/node/bin:/usr/bin:/bin NODE_ENV=production" && \
  $RUN npm ci --include=dev --no-audit --no-fund && $RUN npx next build && systemctl restart aydee-next'
```

- تا وقتی `SITE_NOINDEX=1` در `.env.local` سرور هست، موتورهای جستجو سایت را ایندکس نمی‌کنند؛ برای انتشار واقعی این خط را بردارید و سرویس را ری‌استارت کنید.
- سایت فعلاً روی HTTP ساده است؛ برای انتشار واقعی باید پشت nginx با دامنه و HTTPS برود.
- پوشهٔ `/srv/aydee/data` باید جدا پشتیبان‌گیری شود.
