import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { MakerEmblem } from "@/components/MakerEmblem/MakerEmblem";
import { MakerTrust } from "@/components/MakerTrust/MakerTrust";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { cityName } from "@/lib/cities";
import { type Item, worksOf } from "@/lib/item";
import type { Maker } from "@/lib/maker";
import styles from "./HojrehView.module.css";

/** The حجره of one سازنده: who they are, why to trust them, and their هنر. */
export function HojrehView({ maker, items }: { maker: Maker; items: readonly Item[] }) {
  const works = worksOf(maker.id, items);
  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <div className={styles.name}>
          <MakerEmblem craft={maker.craft} />
          <div>
            <WovenTitle>{`حجره‌ی ${maker.name}`}</WovenTitle>
            <p className={styles.city}>{cityName(maker.city)}</p>
          </div>
        </div>
        {maker.story && <p>{maker.story}</p>}
      </div>
      <MakerTrust maker={maker} />
      <section className={styles.works} aria-labelledby="works">
        <h2 id="works">هنر {maker.name}</h2>
        <ItemGrid items={works} />
      </section>
    </div>
  );
}
