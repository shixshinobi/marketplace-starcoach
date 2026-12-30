import type { Metadata } from "next";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { Button } from "@/components/Button/Button";
import { Character, type Pose } from "@/components/Character/Character";
import { Divider } from "@/components/Divider/Divider";
import { Field } from "@/components/Field/Field";
import { ItemCard } from "@/components/ItemCard/ItemCard";
import { ReadinessTag } from "@/components/ReadinessTag/ReadinessTag";
import { TileBand } from "@/components/TileBand/TileBand";
import { formatBaha } from "@/lib/format";
import type { Item } from "@/lib/item";
import { SECTIONS } from "@/lib/sections";
import { MomentDemo } from "./MomentDemo";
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

const ITEMS: Item[] = [
  { id: "jug", name: "تنگ سفالی", baha: 350, photo: "/samples/jug.svg", readiness: "ready" },
  {
    id: "necklace",
    name: "گردنبند مهره‌ای",
    baha: 480,
    photo: "/samples/necklace.svg",
    readiness: "made-to-order",
  },
  { id: "pickles", name: "ترشی مخلوط", baha: 190, photo: "/samples/pickles.svg", readiness: "ready" },
  { id: "wide", name: "تنگ پهن", baha: 1250, photo: "/samples/jug-wide.svg", readiness: "ready" },
  {
    id: "long",
    name: "گلدان بزرگ سفالی با لعاب فیروزه‌ای و نقش بته‌جقه‌ی دست‌نگار برای کنار شومینه و ورودی خانه‌های قدیمی و حیاط‌های پر از شمعدانی",
    baha: 2400,
    photo: "/samples/jug.svg",
    readiness: "made-to-order",
  },
  { id: "broken", name: "کوزه‌ی لعابی", photo: "/samples/missing.svg", readiness: "ready" },
];

const POSES: [Pose, string][] = [
  ["karim-hello", "اوستا کریم، خوشامد"],
  ["karim-joy", "اوستا کریم، شادی"],
  ["golab-ask", "بی‌بی گلاب، پرسیدن"],
  ["mahrokh-hello", "ماهرخ، خوشامد"],
  ["mahrokh-chest", "ماهرخ، کنار صندوق خالی"],
];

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
        <h2>نقش‌ها</h2>
        <div className={styles.row}>
          <BrandMark size={96} />
          <BrandMark size={48} />
          <BrandMark />
        </div>
        <Divider />
        {SECTIONS.map(({ id, label }) => (
          <figure key={id}>
            <figcaption>{label}</figcaption>
            <TileBand section={id} />
          </figure>
        ))}
      </section>

      <section className={styles.section}>
        <h2>کارت ساخته</h2>
        <div className={styles.cards}>
          {ITEMS.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
        <div className={styles.row}>
          <ReadinessTag readiness="ready" />
          <ReadinessTag readiness="made-to-order" />
        </div>
      </section>

      <section className={styles.section}>
        <h2>شخصیت‌ها</h2>
        <div className={styles.characters}>
          {POSES.map(([pose, name]) => (
            <figure key={pose}>
              <Character pose={pose} />
              <Character pose={pose} size="small" />
              <figcaption>{name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>بخش متغیر</h2>
        <MomentDemo />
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
