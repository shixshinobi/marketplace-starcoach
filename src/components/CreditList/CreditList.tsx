import { TextLink } from "@/components/TextLink/TextLink";
import { PHOTO_CREDITS, type PhotoCredit, type PhotoId } from "@/data/photoCredits";
import type { Item } from "@/lib/item";
import styles from "./CreditList.module.css";

/** Who took each sample photo, and under which licence. */
export function CreditList({ items }: { items: readonly Item[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => {
        const credit: PhotoCredit = PHOTO_CREDITS[item.id as PhotoId];
        return (
          <li key={item.id} className={styles.credit}>
            <img src={item.photo} width={480} height={538} loading="lazy" alt="" />
            <div>
              <h2>{item.name}</h2>
              <p>
                عکاس: <bdi>{credit.author}</bdi>
              </p>
              <p>
                مجوز:{" "}
                {credit.licenceUrl ? (
                  <TextLink href={credit.licenceUrl} lang="en" dir="ltr">
                    {credit.licence}
                  </TextLink>
                ) : (
                  <bdi lang="en">{credit.licence}</bdi>
                )}
              </p>
              <p>
                منبع:{" "}
                <TextLink href={credit.source} lang="en" dir="ltr">
                  {credit.title}
                </TextLink>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
