import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Character } from "@/components/Character/Character";
import { ItemCard } from "@/components/ItemCard/ItemCard";
import { MomentArea } from "@/components/MomentArea/MomentArea";
import { Shamseh } from "@/components/Shamseh/Shamseh";
import { listUrl } from "@/lib/browse";
import { findGifts, type GiftAnswers, giftUrl, LIMITS, RECIPIENTS } from "@/lib/gifts";
import type { Item } from "@/lib/item";
import styles from "./Question.module.css";

/** Leads a link from elsewhere on the page to the question. */
export const QUESTION = "question";

type QuestionProps = {
  answers: GiftAnswers;
  items: readonly Item[];
  /** The address is not read yet: the guide waits, so that she comes in only once. */
  isWaiting?: boolean;
};

const labelOf = <Id extends string>(list: readonly { id: Id; label: string }[], id: Id) =>
  list.find((entry) => entry.id === id)!.label;

/** «به دنبال چه هستید؟» and, for a پیشکش, the two questions and what was found. */
export function Question({ answers, items, isWaiting }: QuestionProps) {
  if (answers.step === "found") return <Gifts answers={answers} items={items} />;
  const { title, choices } = ask(answers);
  return (
    <MomentArea id={QUESTION} moment={answers.step} title={title} ornament={<Shamseh />}>
      <div className={styles.withGuide}>
        <span className={isWaiting ? styles.waiting : undefined}>
          <Character pose="golab-ask" size="small" />
        </span>
        <div data-fresh className={styles.row}>
          {choices}
        </div>
      </div>
    </MomentArea>
  );
}

function ask(answers: Exclude<GiftAnswers, { step: "found" }>): {
  title: string;
  choices: ReactNode;
} {
  switch (answers.step) {
    case "start":
      return {
        title: "به دنبال چه هستید؟",
        choices: (
          <>
            <ButtonLink href={giftUrl({ step: "who" })} stays>
              پیشکشی برای عزیزی
            </ButtonLink>
            <ButtonLink href={listUrl({ category: "crafts" })}>یادگاری برای خودم</ButtonLink>
            <ButtonLink href={listUrl({ category: "food" })}>خوراک خانگی</ButtonLink>
            <ButtonLink href={listUrl({})}>گشتی در بازارچه</ButtonLink>
          </>
        ),
      };
    case "who":
      return {
        title: "پیشکش برای کیست؟",
        choices: RECIPIENTS.map(({ id, label }) => (
          <ButtonLink key={id} href={giftUrl({ step: "max", who: id })} stays>
            {label}
          </ButtonLink>
        )),
      };
    case "max":
      return {
        title: `برای ${labelOf(RECIPIENTS, answers.who)}، تا چه بهایی؟`,
        choices: LIMITS.map(({ id, label }) => (
          <ButtonLink
            key={id}
            href={giftUrl({ step: "found", who: answers.who, max: id, page: 1 })}
            stays
          >
            {label}
          </ButtonLink>
        )),
      };
  }
}

type GiftsProps = { answers: Extract<GiftAnswers, { step: "found" }>; items: readonly Item[] };

function Gifts({ answers, items }: GiftsProps) {
  const { who, max } = answers;
  const { page, shown, hasMore } = findGifts(items, answers);
  return (
    <MomentArea
      id={QUESTION}
      moment={`${who} ${max} ${page}`}
      title={`پیشکش برای ${labelOf(RECIPIENTS, who)}، ${max === "any" ? "با هر بهایی" : labelOf(LIMITS, max)}`}
    >
      {shown.length > 0 ? (
        <ul data-fresh className={styles.gifts}>
          {shown.map((item) => (
            <li key={item.id}>
              <ItemCard item={item} />
              <p>{item.gift?.why}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p data-fresh>چنین پیشکشی هنوز به بازارچه نرسیده است. با بهای دیگری بپرسید.</p>
      )}
      <div className={styles.row}>
        {hasMore && (
          <ButtonLink href={giftUrl({ ...answers, page: page + 1 })} stays>
            سه‌تای دیگر
          </ButtonLink>
        )}
        <ButtonLink href={giftUrl({ step: "who" })} variant="link" stays>
          از نو بپرسید
        </ButtonLink>
      </div>
    </MomentArea>
  );
}
