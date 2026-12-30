import { type CSSProperties, Fragment } from "react";
import styles from "./WovenTitle.module.css";

/** The main title of a page. Its words come in like warp and weft: one from above, one from below. */
export function WovenTitle({ children }: { children: string }) {
  return (
    <h1 className={styles.title}>
      {children.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className={styles.word} style={{ "--i": i } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}
