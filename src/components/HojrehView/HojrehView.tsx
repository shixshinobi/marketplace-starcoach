import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { MakerTrust } from "@/components/MakerTrust/MakerTrust";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { cityName } from "@/lib/cities";
import { type Item, newestFirst } from "@/lib/item";
import type { Maker } from "@/lib/maker";
import styles from "./HojrehView.module.css";

/** The حجره of one سازنده: who they are, why to trust them, and their هنر. */
export function HojrehView({ maker, items }: { maker: Maker; items: readonly Item[] }) {
  return (
    <div className={styles.page}>
      <div className={styles.intro}>
        <WovenTitle>{`حجره‌ی ${maker.name}`}</WovenTitle>
        <p className={styles.city}>{cityName(maker.city)}</p>
        <p>{maker.story}</p>
      </div>
      <MakerTrust maker={maker} />
      <section className={styles.works} aria-labelledby="works">
        <h2 id="works">هنر {maker.name}</h2>
        <ItemGrid items={newestFirst(items.filter(({ makerId }) => makerId === maker.id))} />
      </section>
    </div>
  );
}
