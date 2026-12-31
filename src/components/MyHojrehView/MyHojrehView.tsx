"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";
import { Icon } from "@/components/Icon/Icon";
import { ItemGrid } from "@/components/ItemGrid/ItemGrid";
import { FramedPhoto } from "@/components/FramedPhoto/FramedPhoto";
import { Opening } from "@/components/Opening/Opening";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { newestFirst } from "@/lib/item";
import type { Answers } from "@/lib/itemForm";
import { MINE, myHojreh, myItems, remove, startEdit, startOver } from "@/lib/myHojreh";
import { useMyHojreh } from "@/lib/useMyHojreh";
import styles from "./MyHojrehView.module.css";

const NEW = "/my-hojreh/new";

/** حجره‌ی من: what to do next, and everything the سازنده has put in the ویترین. */
export function MyHojrehView() {
  const mine = useMyHojreh();
  const [removed, setRemoved] = useState<string>();
  const news = useRef<HTMLDivElement>(null);

  // The pressed button went away with its ساخته.
  useEffect(() => {
    if (removed) news.current?.focus();
  }, [removed]);

  if (!mine) return <Opening />;
  const { maker, draft } = mine;
  const items = newestFirst(myItems(mine));
  return (
    <div className={styles.page}>
      <div ref={news} role="status" tabIndex={-1} className={styles.news}>
        {removed && `«${removed}» از ویترین برداشته شد.`}
      </div>
      {items.length === 0 || !maker ? (
        <Start draft={draft} isKnown={maker !== undefined} />
      ) : (
        <>
          <div className={styles.top}>
            <WovenTitle>{`حجره‌ی ${maker.name}`}</WovenTitle>
            <div className={styles.row}>
              {!draft && (
                <ButtonLink href={NEW} variant="main">
                  ساخته‌ی تازه بگذارید
                </ButtonLink>
              )}
              <ButtonLink href={`/hojreh/${MINE}`} variant="link">
                حجره از نگاه خریدار
              </ButtonLink>
            </div>
          </div>
          {draft && (
            <section className={styles.half} aria-labelledby="half">
              <h2 id="half">ساخته‌ای نیمه‌کاره دارید</h2>
              <HalfDone draft={draft} />
            </section>
          )}
          <section className={styles.works} aria-labelledby="works">
            <h2 id="works">ساخته‌های شما</h2>
            <ItemGrid
              items={items}
              below={({ id, name }) => (
                <div className={styles.tools}>
                  <ButtonLink
                    href={`/my-hojreh/edit?item=${id}`}
                    variant="link"
                    onClick={() => myHojreh.update((record) => startEdit(record, id))}
                  >
                    <Icon name="edit" size="small" />
                    ویرایش <span className="visually-hidden">{name}</span>
                  </ButtonLink>
                  <RemoveButton
                    name={name}
                    onRemove={() => {
                      myHojreh.update((record) => remove(record, id));
                      setRemoved(name);
                    }}
                  />
                </div>
              )}
            />
          </section>
        </>
      )}
    </div>
  );
}

/** With nothing in the ویترین there is only one thing to do. */
function Start({ draft, isKnown }: { draft?: Answers; isKnown: boolean }) {
  if (draft) {
    return (
      <GuideMessage
        pose="karim-hello"
        title="ساخته‌ای نیمه‌کاره دارید"
        text="پاسخ‌هایتان سر جای خود هستند. از همان‌جا ادامه دهید."
      >
        <HalfDone draft={draft} />
      </GuideMessage>
    );
  }
  return (
    <GuideMessage
      pose="karim-hello"
      title={isKnown ? "حجره‌تان جای ساخته‌ی تازه دارد" : "هنرتان را به بازارچه بیاورید"}
      text={
        isKnown
          ? "اکنون چیزی از شما در ویترین نیست."
          : "چند پرسش کوتاه می‌پرسیم و حجره‌ی شما با نخستین ساخته برپا می‌شود."
      }
    >
      <div className={styles.start}>
        <ButtonLink href={NEW} variant="main">
          {isKnown ? "ساخته‌ی تازه بگذارید" : "نخستین ساخته را بگذارید"}
        </ButtonLink>
      </div>
    </GuideMessage>
  );
}

function HalfDone({ draft: { photo, photoSet, name } }: { draft: Answers }) {
  return (
    <div className={styles.halfDone}>
      <span className={styles.thumb}>
        <FramedPhoto src={photo} srcSet={photoSet} sizes="64px" />
      </span>
      {name && <strong>{name}</strong>}
      <div className={styles.row}>
        <ButtonLink href={NEW} variant="main">
          ادامه
        </ButtonLink>
        <ButtonLink href={NEW} variant="link" onClick={() => myHojreh.update(startOver)}>
          از نو
        </ButtonLink>
      </div>
    </div>
  );
}

/** Asks once, in its own place, before the ساخته is gone. */
function RemoveButton({ name, onRemove }: { name: string; onRemove: () => void }) {
  const [state, setState] = useState<"calm" | "asking" | "stayed">("calm");
  const question = useRef<HTMLParagraphElement>(null);
  const box = useRef<HTMLDivElement>(null);

  // Each press takes its own button away.
  useEffect(() => {
    if (state === "asking") question.current?.focus();
    if (state === "stayed") box.current?.querySelector("button")?.focus();
  }, [state]);

  if (state === "asking") {
    return (
      <div className={styles.asking}>
        <p ref={question} tabIndex={-1}>
          «{name}» از ویترین برداشته شود؟
        </p>
        <Button onClick={onRemove}>بله، بردارید</Button>
        <Button variant="quiet" onClick={() => setState("stayed")}>
          بماند
        </Button>
      </div>
    );
  }
  return (
    <div ref={box}>
      <Button variant="link" onClick={() => setState("asking")}>
        <Icon name="remove" size="small" />
        برداشتن <span className="visually-hidden">{name} از ویترین</span>
      </Button>
    </div>
  );
}
