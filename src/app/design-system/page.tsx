import type { Metadata } from "next";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { Button } from "@/components/Button/Button";
import { Character, type Pose } from "@/components/Character/Character";
import { CraftEdge } from "@/components/CraftEdge/CraftEdge";
import { Divider } from "@/components/Divider/Divider";
import { Field } from "@/components/Field/Field";
import { ItemCard } from "@/components/ItemCard/ItemCard";
import { MakerEmblem } from "@/components/MakerEmblem/MakerEmblem";
import { ReadinessTag } from "@/components/ReadinessTag/ReadinessTag";
import { Shamseh } from "@/components/Shamseh/Shamseh";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { CATEGORIES } from "@/lib/categories";
import { formatBaha } from "@/lib/format";
import type { CardItem } from "@/lib/item";
import { GHALAMKAR, KHATAM, KILIM, TERMEH, TILES } from "@/motifs/crafts";
import { FormDemo } from "./FormDemo";
import { MomentDemo } from "./MomentDemo";
import { MotionDemo } from "./MotionDemo";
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

const ITEMS: CardItem[] = [
  { id: "jug", name: "تنگ سفالی", baha: 350, photo: "/samples/jug.svg" },
  {
    id: "necklace",
    name: "گردنبند مهره‌ای",
    baha: 480,
    photo: "/samples/necklace.svg",
  },
  { id: "pickles", name: "ترشی مخلوط", baha: 190, photo: "/samples/pickles.svg" },
  { id: "wide", name: "تنگ پهن", baha: 1250, photo: "/samples/jug-wide.svg" },
  {
    id: "long",
    name: "گلدان بزرگ سفالی با لعاب فیروزه‌ای و نقش بته‌جقه‌ی دست‌نگار برای کنار شومینه و ورودی خانه‌های قدیمی و حیاط‌های پر از شمعدانی",
    baha: 2400,
    photo: "/samples/jug.svg",
  },
  { id: "broken", name: "کوزه‌ی لعابی", photo: "/samples/missing.svg" },
];

const CRAFTS = [
  ["خاتم", KHATAM],
  ["گلیم", KILIM],
  ["ترمه", TERMEH],
  ["قلمکار", GHALAMKAR],
  ["کاشی", TILES],
] as const;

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
      <WovenTitle>اجزای بازارچه سنتی</WovenTitle>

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
      </section>

      <section className={styles.section}>
        <h2>لبه‌ی هنرها</h2>
        {CRAFTS.map(([name, unit]) => (
          <figure key={name}>
            <CraftEdge unit={unit} height={unit.height} />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
        <div className={styles.row}>
          <div className={styles.shamseh}>
            <Shamseh />
          </div>
          {CATEGORIES.map(({ id }) => (
            <MakerEmblem key={id} craft={id} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2>نقش بازارچه و حرکت آن</h2>
        <MotionDemo />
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
          <FormDemo />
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
