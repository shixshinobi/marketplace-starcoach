"use client";

import { useEffect, useRef } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { GuideMessage } from "@/components/GuideMessage/GuideMessage";
import { NotKept } from "@/components/NotKept/NotKept";
import { useMyHojreh } from "@/lib/useMyHojreh";
import styles from "./ItemArrived.module.css";

/** The ساخته is in the ویترین, or its changes are: Karim is glad and shows the way to it. */
export function ItemArrived({ id, isNew }: { id: string; isNew: boolean }) {
  const name = useMyHojreh()?.works.find((work) => work.id === id)?.answers.name;
  const message = useRef<HTMLDivElement>(null);

  // The pressed button is gone; focus here has the news read out.
  useEffect(() => message.current?.focus(), []);

  return (
    <div ref={message} tabIndex={-1} className={styles.message}>
      <GuideMessage
        pose={isNew ? "karim-joy" : "karim-hello"}
        title={isNew ? `«${name}» به ویترین رسید` : "تغییرها در ویترین است"}
        text="این نسخه نمونه است؛ ساخته‌ی شما فقط در همین مرورگر دیده می‌شود."
      >
        <NotKept />
        <div className={styles.row}>
          <ButtonLink href={`/items/${id}`} variant="main">
            دیدن ساخته
          </ButtonLink>
          <ButtonLink href="/">رفتن به بازارچه</ButtonLink>
        </div>
      </GuideMessage>
    </div>
  );
}
