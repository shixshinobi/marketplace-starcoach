import { Suspense } from "react";
import { CraftEdge } from "@/components/CraftEdge/CraftEdge";
import { GanjehLink } from "@/components/GanjehLink/GanjehLink";
import { HomeSections } from "@/components/HomeSections/HomeSections";
import { MakerInvitation } from "@/components/MakerInvitation/MakerInvitation";
import { Question } from "@/components/Question/Question";
import { QuestionFromAddress } from "@/components/Question/QuestionFromAddress";
import { TextLink } from "@/components/TextLink/TextLink";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { HOME } from "@/data/home";
import { ITEMS } from "@/data/items";
import { findMaker } from "@/data/makers";
import { TILES } from "@/motifs/crafts";
import styles from "./home.module.css";

export default function BazaarPage() {
  return (
    <div className={styles.home}>
      <div className={styles.top}>
        <WovenTitle>هنر دست، از دل خانه‌های ایران</WovenTitle>
        <GanjehLink items={ITEMS} />
      </div>
      <Suspense fallback={<Question answers={{ step: "start" }} items={ITEMS} isWaiting />}>
        <QuestionFromAddress items={ITEMS} />
      </Suspense>
      <HomeSections items={ITEMS} picks={HOME} maker={findMaker(HOME.makerOfTheWeek)!} />
      <MakerInvitation />
      <footer className={styles.footer}>
        <div className={styles.tiles}>
          <div>
            <CraftEdge unit={TILES} height={56} />
          </div>
        </div>
        <p>سازنده‌ها، بهاها و شماره‌ها نمونه‌اند.</p>
        <TextLink href="/photo-credits">عکس‌ها از کیست؟</TextLink>
      </footer>
    </div>
  );
}
