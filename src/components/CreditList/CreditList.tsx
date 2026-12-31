import { TextLink } from "@/components/TextLink/TextLink";
import { PHOTO_CREDITS, type PhotoCredit, type PhotoId } from "@/data/photoCredits";
import styles from "./CreditList.module.css";

type CreditListProps = { photos: readonly { id: string; name: string; photo?: string }[] };

/** Who took each sample photo, and under which licence. */
export function CreditList({ photos }: CreditListProps) {
  return (
    <ul className={styles.list}>
      {photos.map(({ id, name, photo }) => {
        const credit: PhotoCredit = PHOTO_CREDITS[id as PhotoId];
        return (
          <li key={id} className={styles.credit}>
            <img src={photo} width={480} height={538} loading="lazy" alt="" />
            <div>
              <h2>{name}</h2>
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
