"use client";

import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { CraftEdge } from "@/components/CraftEdge/CraftEdge";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { MakerIntro } from "@/components/MakerIntro/MakerIntro";
import { Pattern } from "@/components/Pattern/Pattern";
import { QUESTION } from "@/components/Question/Question";
import { Rug } from "@/components/Rug/Rug";
import { listUrl } from "@/lib/browse";
import { giftUrl } from "@/lib/gifts";
import { homeSections, type Picks } from "@/lib/homeSections";
import type { Item } from "@/lib/item";
import type { Maker } from "@/lib/maker";
import { useAllItems } from "@/lib/useMyHojreh";
import { GHALAMKAR, KHATAM, TERMEH } from "@/motifs/crafts";
import styles from "./HomeSections.module.css";

type HomeSectionsProps = {
  items: readonly Item[];
  picks: Picks;
  /** Of the week. */
  maker: Maker;
};

/** The five sections under the question, always in this order; some wear the edge of a craft. */
export function HomeSections({ items, picks, maker }: HomeSectionsProps) {
  const sections = homeSections(useAllItems(items), picks);
  return (
    <>
      <Section id="chosen" title="سرِ گنجه" note="دست‌چین این هفته‌ی بازارچه" items={sections.chosen} edge={<CraftEdge unit={KHATAM} height={26} />} />

      <Rug>
        <section className={styles.section} aria-labelledby="week">
          <h2 id="week">استادکار هفته</h2>
          <div className={styles.maker}>
            <MakerIntro maker={maker} heading="h3" />
            <blockquote className={styles.verse}>
              <p>مرد خردمند هنرپیشه را</p>
              <p>عمر دو بایست در این روزگار</p>
              <p>تا به یکی تجربه اندوختن</p>
              <p>با دگری تجربه بردن به کار</p>
            </blockquote>
          </div>
          <ItemGrid items={sections.ofTheWeek} />
        </section>
      </Rug>

      <Section id="fresh" title="تازه از حجره‌ها" items={sections.fresh}>
        <ButtonLink href={listUrl({})}>همه‌ی ساخته‌ها</ButtonLink>
      </Section>
      <div className={styles.wrapped}>
        <div className={styles.termeh}>
          <Pattern unit={TERMEH} />
        </div>
        <Section id="gifts" title="چشم‌روشنی" note="برای وقتی که دست خالی نمی‌روید" items={sections.gifts}>
          <ButtonLink href={giftUrl({ step: "who" })} stays={QUESTION}>
            پیشکش مناسب را پیدا کن
          </ButtonLink>
        </Section>
      </div>
      <div className={styles.cloth}>
        <CraftEdge unit={GHALAMKAR} height={44} />
        <div className={styles.table}>
          <Section id="food" title="سفره‌ی خانگی" items={sections.food}>
            <ButtonLink href={listUrl({ category: "food" })}>همه‌ی خوراک‌ها</ButtonLink>
          </Section>
        </div>
        <CraftEdge unit={GHALAMKAR} height={44} />
      </div>
    </>
  );
}

type SectionProps = {
  id: string;
  title: string;
  note?: string;
  items: readonly Item[];
  /** Closes the heading off from the cards. */
  edge?: ReactNode;
  children?: ReactNode;
};

function Section({ id, title, note, items, edge, children }: SectionProps) {
  return (
    <section className={styles.section} aria-labelledby={id}>
      <div>
        <h2 id={id}>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      {edge}
      <ItemGrid items={items} />
      {children && <div>{children}</div>}
    </section>
  );
}
