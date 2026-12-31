import type { Metadata } from "next";
import { BrandMark } from "@/components/BrandMark/BrandMark";
import { Button } from "@/components/Button/Button";
import { Character, type Pose } from "@/components/Character/Character";
import { ContactMaker } from "@/components/ContactMaker/ContactMaker";
import { CraftEdge } from "@/components/CraftEdge/CraftEdge";
import { Divider } from "@/components/Divider/Divider";
import { EmptyChest } from "@/components/EmptyChest/EmptyChest";
import { Field } from "@/components/Field/Field";
import { SelectField } from "@/components/Field/SelectField";
import { TextArea } from "@/components/Field/TextArea";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { ItemCard } from "@/components/ItemCard/ItemCard";
import { ItemThumb } from "@/components/ItemThumb/ItemThumb";
import { MakerEmblem } from "@/components/MakerEmblem/MakerEmblem";
import { MakerIntro } from "@/components/MakerIntro/MakerIntro";
import { MakerTrust } from "@/components/MakerTrust/MakerTrust";
import { NotKeptWarning } from "@/components/NotKept/NotKept";
import { ReadinessTag } from "@/components/ReadinessTag/ReadinessTag";
import { Rug } from "@/components/Rug/Rug";
import { SaveButton } from "@/components/SaveButton/SaveButton";
import { Shamseh } from "@/components/Shamseh/Shamseh";
import { StepCount } from "@/components/StepCount/StepCount";
import { TextLink } from "@/components/TextLink/TextLink";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { MAKERS } from "@/data/makers";
import { CATEGORIES } from "@/lib/categories";
import { formatBaha } from "@/lib/format";
import type { CardItem } from "@/lib/item";
import { CRAFTS as MAKER_CRAFTS } from "@/lib/maker";
import { GHALAMKAR, KHATAM, KILIM, TERMEH, TILES } from "@/motifs/crafts";
import { ChoicesDemo } from "./ChoicesDemo";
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

/** With a score and the مُهر, with only a score, and a تازه‌وارد. */
const TRUST = [
  MAKERS.find(({ score, hasSeal }) => score && hasSeal)!,
  MAKERS.find(({ score, hasSeal }) => score && !hasSeal)!,
  MAKERS.find(({ score }) => score === undefined)!,
];

const ICONS: [IconName, string][] = [
  ["bazaar", "بازارچه"],
  ["messages", "پیام‌ها"],
  ["hojreh", "حجره"],
  ["phone", "تماس"],
  ["copy", "رونوشت"],
  ["done", "انجام شد"],
  ["camera", "عکس"],
  ["edit", "ویرایش"],
  ["remove", "برداشتن"],
  ...CATEGORIES.map(({ id, label }): [IconName, string] => [id, label]),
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
        <h2>نقش‌های دستی</h2>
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
          {MAKER_CRAFTS.map((craft) => (
            <MakerEmblem key={craft} craft={craft} />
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
        <h2>سازنده و اعتماد به او</h2>
        <Rug>
          <MakerIntro maker={MAKERS[0]} heading="h3" />
        </Rug>
        {TRUST.map((maker) => (
          <MakerTrust key={maker.id} maker={maker} />
        ))}
        <div className={styles.row}>
          <ContactMaker name={MAKERS[0].name} phone={MAKERS[0].phone} />
          <SaveButton itemId="showcase" />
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
        <EmptyChest text="چنین ساخته‌ای هنوز به بازارچه نرسیده است.">
          <TextLink href="/items">همه‌ی ساخته‌ها</TextLink>
        </EmptyChest>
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
        <h2>آیکون‌ها</h2>
        <div className={styles.row}>
          <Icon name="pottery" size="small" />
          <Icon name="pottery" />
          <Icon name="pottery" size="large" />
        </div>
        <ul className={styles.swatches}>
          {ICONS.map(([icon, name]) => (
            <li key={icon}>
              <Icon name={icon} />
              <br />
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2>فیلدها</h2>
        <NotKeptWarning />
        <ItemThumb answers={{ photo: "/photos/blue-mug-480.webp", name: "لیوان لاجوردی" }} />
        <StepCount at={2} of={7} />
        <ChoicesDemo />
        <div className={styles.columns}>
          <FormDemo />
          <Field
            label="بها به هزار تومان"
            defaultValue="چهارصد"
            error="بها را با رقم بنویسید، مثل ۴۰۰."
          />
          <SelectField label="شهر شما" error="شهرتان را انتخاب کنید.">
            <option value="">انتخاب کنید</option>
          </SelectField>
          <SelectField label="شهر شما">
            <option>رشت</option>
          </SelectField>
          <TextArea label="توضیح ساخته (اختیاری)" hint="چه اندازه‌ای دارد؟" />
          <TextArea label="توضیح ساخته" error="چند کلمه درباره‌ی ساخته بنویسید." />
        </div>
      </section>

      <section className={styles.section}>
        <h2>بها</h2>
        <p>{[480, 1250, null].map((baha) => formatBaha(baha)).join("، ")}</p>
      </section>
    </main>
  );
}
