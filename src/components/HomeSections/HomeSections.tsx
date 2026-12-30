import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Divider } from "@/components/Divider/Divider";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { listUrl } from "@/lib/browse";
import { cityName } from "@/lib/cities";
import { giftUrl } from "@/lib/gifts";
import type { homeSections } from "@/lib/homeSections";
import type { Item } from "@/lib/item";
import type { Maker } from "@/lib/maker";
import styles from "./HomeSections.module.css";

type HomeSectionsProps = { sections: ReturnType<typeof homeSections>; maker: Maker };

/** The five sections under the question, always in this order. */
export function HomeSections({ sections, maker }: HomeSectionsProps) {
  return (
    <>
      <Section id="chosen" title="سرِ گنجه" note="دست‌چین این هفته‌ی بازارچه" items={sections.chosen} />

      <section className={styles.week} aria-labelledby="week">
        <h2 id="week">استادکار هفته</h2>
        <Divider />
        <div className={styles.maker}>
          <div className={styles.about}>
            <h3>
              {maker.name}، {cityName(maker.city)}
            </h3>
            <p>{maker.tagline}</p>
            <ButtonLink href={`/hojreh/${maker.id}`}>حجره‌ی {maker.name}</ButtonLink>
          </div>
          <blockquote className={styles.verse}>
            <p>مرد خردمند هنرپیشه را</p>
            <p>عمر دو بایست در این روزگار</p>
            <p>تا به یکی تجربه اندوختن</p>
            <p>با دگری تجربه بردن به کار</p>
          </blockquote>
        </div>
        <ItemGrid items={sections.ofTheWeek} />
      </section>

      <Section id="fresh" title="تازه از حجره‌ها" items={sections.fresh}>
        <ButtonLink href={listUrl({})}>همه‌ی ساخته‌ها</ButtonLink>
      </Section>
      <Section id="gifts" title="چشم‌روشنی" note="برای وقتی که دست خالی نمی‌روید" items={sections.gifts}>
        <ButtonLink href={giftUrl({ step: "who" })}>پیشکش مناسب را پیدا کن</ButtonLink>
      </Section>
      <Section id="food" title="سفره‌ی خانگی" items={sections.food}>
        <ButtonLink href={listUrl({ category: "food" })}>همه‌ی خوراک‌ها</ButtonLink>
      </Section>
    </>
  );
}

type SectionProps = {
  id: string;
  title: string;
  note?: string;
  items: readonly Item[];
  children?: ReactNode;
};

function Section({ id, title, note, items, children }: SectionProps) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <div>
        <h2 id={id}>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      <ItemGrid items={items} />
      {children && <div>{children}</div>}
    </section>
  );
}
