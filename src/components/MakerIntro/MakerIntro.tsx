import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { MakerEmblem } from "@/components/MakerEmblem/MakerEmblem";
import { cityName } from "@/lib/cities";
import type { Maker } from "@/lib/maker";
import styles from "./MakerIntro.module.css";

type MakerIntroProps = {
  maker: Maker;
  /** Its place in the headings of the page. */
  heading: "h2" | "h3";
  /** Of the heading, for the part of the page it names. */
  headingId?: string;
};

/** Who made it, in short, and the way to their حجره. */
export function MakerIntro({ maker, heading: Heading, headingId }: MakerIntroProps) {
  return (
    <div className={styles.intro}>
      <MakerEmblem craft={maker.craft} />
      <div className={styles.about}>
        <Heading id={headingId}>
          {maker.name}، {cityName(maker.city)}
        </Heading>
        {maker.tagline && <p>{maker.tagline}</p>}
        <ButtonLink href={`/hojreh/${maker.id}`}>حجره‌ی {maker.name}</ButtonLink>
      </div>
    </div>
  );
}
