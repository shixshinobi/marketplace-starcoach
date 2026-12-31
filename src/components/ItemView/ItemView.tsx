import Link from "next/link";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { ContactMaker } from "@/components/ContactMaker/ContactMaker";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { LeafPhoto } from "@/components/LeafPhoto/LeafPhoto";
import { MakerEmblem } from "@/components/MakerEmblem/MakerEmblem";
import { ReadinessTag } from "@/components/ReadinessTag/ReadinessTag";
import { SaveButton } from "@/components/SaveButton/SaveButton";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { listUrl } from "@/lib/browse";
import { CATEGORIES } from "@/lib/categories";
import { cityName } from "@/lib/cities";
import { formatBaha, toPersianDigits } from "@/lib/format";
import type { Item } from "@/lib/item";
import type { Maker } from "@/lib/maker";
import styles from "./ItemView.module.css";

type ItemViewProps = { item: Item; maker: Maker; items: readonly Item[] };

/** Everything a خریدار needs before calling the سازنده. */
export function ItemView({ item, maker, items }: ItemViewProps) {
  const others = items.filter(({ id, makerId }) => makerId === maker.id && id !== item.id);
  const category = CATEGORIES.find(({ id }) => id === item.category)!;
  return (
    <div className={styles.page}>
      <article className={styles.item}>
        <LeafPhoto
          src={item.photo}
          srcSet={item.photoSet}
          sizes="(min-width: 768px) 420px, 92vw"
        />
        <div className={styles.text}>
          <WovenTitle>{item.name}</WovenTitle>
          <p className={styles.baha}>{formatBaha(item.baha)}</p>
          <div className={styles.row}>
            <ReadinessTag readiness={item.readiness} />
            {item.readiness === "made-to-order" && item.makingDays && (
              <span>{toPersianDigits(item.makingDays)} روزه آماده می‌شود</span>
            )}
          </div>
          <p>{item.description}</p>
          <dl className={styles.facts}>
            <dt>ارسال</dt>
            <dd>
              {item.shipping === "iran"
                ? "به همه‌ی ایران فرستاده می‌شود"
                : `فقط در ${cityName(item.city)} فرستاده می‌شود`}
            </dd>
            {item.food && (
              <>
                <dt>مواد</dt>
                <dd>{item.food.ingredients}</dd>
                <dt>ماندگاری</dt>
                <dd>{item.food.keepsFor}</dd>
              </>
            )}
            <dt>دسته</dt>
            <dd>
              <Link href={listUrl({ category: category.id })} className={styles.category}>
                {category.label}
              </Link>
            </dd>
          </dl>
          <div className={styles.actions}>
            <ContactMaker name={maker.name} phone={maker.phone} />
            <SaveButton itemId={item.id} />
          </div>
        </div>
      </article>

      <section className={styles.maker} aria-labelledby="maker">
        <MakerEmblem craft={item.category} />
        <div className={styles.about}>
          <h2 id="maker">
            {maker.name}، {cityName(maker.city)}
          </h2>
          <p>{maker.tagline}</p>
          <ButtonLink href={`/hojreh/${maker.id}`}>حجره‌ی {maker.name}</ButtonLink>
        </div>
      </section>

      {others.length > 0 && (
        <section className={styles.others} aria-labelledby="others">
          <h2 id="others">ساخته‌های دیگر {maker.name}</h2>
          <ItemGrid items={others.slice(0, 3)} />
        </section>
      )}
    </div>
  );
}
