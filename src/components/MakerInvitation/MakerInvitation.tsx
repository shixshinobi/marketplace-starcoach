import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Shamseh } from "@/components/Shamseh/Shamseh";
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
      <div className={styles.sun}>
        <Shamseh />
      </div>
    </section>
  );
}
