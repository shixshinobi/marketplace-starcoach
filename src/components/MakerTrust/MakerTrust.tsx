import { formatScore } from "@/lib/format";
import type { Maker } from "@/lib/maker";
import styles from "./MakerTrust.module.css";

/** Why a خریدار can trust a سازنده: the score, and apart from it the مُهر. */
export function MakerTrust({ maker: { score, hasSeal } }: { maker: Maker }) {
  return (
    <ul className={styles.list}>
      <li className={styles.sign}>
        {score === undefined ? (
          <>
            <strong>تازه‌وارد</strong>
            <span>به‌تازگی به بازارچه آمده و هنوز امتیازی ندارد.</span>
          </>
        ) : (
          <>
            <strong>{formatScore(score)}</strong>
            <span>از رضایت خریداران، درستی نوشته‌ها و پاسخ‌گویی به دست آمده است.</span>
          </>
        )}
      </li>
      {hasSeal && (
        <li className={styles.sign}>
          <strong>مُهر بازارچه</strong>
          <span>بازارچه هویت سازنده و کارگاه یا آشپزخانه‌ی او را بررسی کرده است.</span>
        </li>
      )}
    </ul>
  );
}
