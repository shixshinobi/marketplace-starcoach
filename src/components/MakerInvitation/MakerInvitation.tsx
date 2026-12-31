import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Icon } from "@/components/Icon/Icon";
import { CATEGORIES } from "@/lib/categories";
import styles from "./MakerInvitation.module.css";

/** At the end of the bazaar, for those who make things themselves. */
export function MakerInvitation() {
  return (
    <section className={styles.invitation} aria-labelledby="invitation">
      <div className={styles.text}>
        <h2 id="invitation">شما هم هنری در دست دارید؟</h2>
        <p>با چند پرسش کوتاه، ساخته‌تان را در ویترین بگذارید تا خریدار مستقیم با شما تماس بگیرد.</p>
        <ButtonLink href="/my-hojreh" variant="main">
          ساخته‌تان را بگذارید
        </ButtonLink>
      </div>
      <div className={styles.things}>
        {CATEGORIES.map(({ id }) => (
          <Icon key={id} name={id} size="large" />
        ))}
      </div>
    </section>
  );
}
