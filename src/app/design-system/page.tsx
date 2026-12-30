import type { Metadata } from "next";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import { formatBaha } from "@/lib/format";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "نمایش اجزا",
  robots: { index: false, follow: false },
};

const COLOURS = [
  ["main", "اصلی"],
  ["second", "دوم"],
  ["accent", "تأکید"],
  ["bg", "زمینه"],
  ["surface", "سطح"],
  ["ink", "متن"],
] as const;

export default function DesignSystemPage() {
  return (
    <main className={styles.page}>
      <h1>اجزای بازارچه سنتی</h1>

      <section className={styles.section}>
        <h2>رنگ‌ها</h2>
        <ul className={styles.swatches}>
          {COLOURS.map(([token, name]) => (
            <li key={token}>
              <span
                data-testid={`swatch-${token}`}
                className={styles.swatch}
                style={{ backgroundColor: `var(--${token})` }}
              />
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2>دکمه‌ها</h2>
        <div className={styles.row}>
          <Button>پیدا کن</Button>
          <Button variant="quiet">در گنجه‌ی من بگذار</Button>
          <Button variant="link">از نو بپرسید</Button>
        </div>
        <div className={styles.row}>
          <Button busy>بفرست</Button>
          <Button disabled>بفرست</Button>
        </div>
      </section>

      <section className={styles.section}>
        <h2>فیلدها</h2>
        <div className={styles.columns}>
          <Field label="نام ساخته" hint="مثلا کاسه‌ی آبی" />
          <Field
            label="بها به هزار تومان"
            defaultValue="چهارصد"
            error="بها را با رقم بنویسید، مثل ۴۰۰."
          />
        </div>
      </section>

      <section className={styles.section}>
        <h2>بها</h2>
        <p>{[480, 1250, null].map((baha) => formatBaha(baha)).join("، ")}</p>
      </section>
    </main>
  );
}
