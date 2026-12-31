# بازارچه سنتی

بازارچه‌ی آنلاین هنرهای دستی و خوراک خانگی. پروژه‌ی چالش ۴ بوت‌کمپ StarCoach، فقط فرانت با Next.js.

## اجرا

نسخه‌ی Node.js باید ۲۲ یا بالاتر باشد.

```bash
npm install
npm run dev
```

برنامه در `http://localhost:3000` باز می‌شود. صفحه‌ی `/design-system` همه‌ی اجزای مشترک را نشان می‌دهد.

## تست

| کار | دستور |
|---|---|
| تست سریع اجزا | `npm test` |
| تست در مرورگر، با Chrome نصب‌شده | `npm run test:e2e` |
| بررسی نوع‌ها | `npm run typecheck` |
| ساخت نسخه‌ی نهایی | `npm run build` |

تست مرورگر نسخه‌ی نهایی را خودش می‌سازد و روی درگاه ۳۲۱۰ اجرا می‌کند. اگر برنامه از قبل روی همان درگاه باز باشد، از همان استفاده می‌کند.

## کجا چیست؟

- **رنگ، فاصله و زمان حرکت:** `src/styles/tokens.css`؛ فقط زمان حرکت نقش در `src/motion/patternController.ts` است
- **اجزای مشترک:** `src/components`
- **سازنده‌ها و ساخته‌های نمونه:** `src/data`
- **قاعده‌های صافی و پیشکش:** `src/lib/browse.ts` و `src/lib/gifts.ts`
- **پرسش‌های گذاشتن ساخته:** `src/lib/itemForm.ts`؛ پاسخ‌ها و ساخته‌های سازنده در `localStorage` همان مرورگر، با کلید `my-hojreh`، می‌مانند (`src/lib/myHojreh.ts`)
- **عکس‌های نمونه:** `public/photos`؛ عکاس و مجوز هر کدام در `src/data/photoCredits.ts` است
- **قاب عکس‌ها:** `src/components/Frame`؛ نقش آن را `npm run frames` از روی رنگ‌های `tokens.css` می‌کشد
- **واژه‌ها:** `GLOSSARY.md`
- **نمونه‌های طراحی:** `docs/design`
- **مشخصات و تغییرها:** `openspec`
