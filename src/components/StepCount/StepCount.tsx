import { toPersianDigits } from "@/lib/format";
import styles from "./StepCount.module.css";

/** How far along a form is, in words and as a row of knots that fills up like a carpet. */
export function StepCount({ at, of }: { at: number; of: number }) {
  return (
    <div className={styles.count}>
      <p>
        قدم {toPersianDigits(at)} از {toPersianDigits(of)}
      </p>
      <span className={styles.knots} aria-hidden="true">
        {Array.from({ length: of }, (_, i) => (
          <span key={i} className={i < at ? styles.tied : styles.knot} />
        ))}
      </span>
    </div>
  );
}
