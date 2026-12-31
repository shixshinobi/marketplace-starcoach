"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { formatPhone } from "@/lib/format";
import { isSamplePhone } from "@/lib/itemForm";
import styles from "./ContactMaker.module.css";

/** Shows the phone number of a سازنده once the خریدار asks for it. */
export function ContactMaker({ name, phone }: { name: string; phone: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [news, setNews] = useState("");
  const box = useRef<HTMLDivElement>(null);

  // The pressed button is gone; focus on the number has it read out.
  useEffect(() => {
    if (isOpen) box.current?.focus();
  }, [isOpen]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(phone);
      setNews("رونوشت شد");
    } catch {
      setNews("رونوشت نشد. شماره را خودتان بنویسید.");
    }
  }

  if (!isOpen) return <Button onClick={() => setIsOpen(true)}>تماس با سازنده</Button>;
  return (
    <div className={styles.box}>
      <div ref={box} tabIndex={-1}>
        <p>شماره‌ی {name}</p>
        <p className={styles.digits}>
          <bdi dir="ltr">{formatPhone(phone)}</bdi>
        </p>
      </div>
      <div className={styles.row}>
        <ButtonLink href={`tel:${phone}`} variant="main">
          زنگ بزنید
        </ButtonLink>
        <Button variant="quiet" onClick={copy}>
          رونوشت شماره
        </Button>
      </div>
      <p role="status">{news}</p>
      {isSamplePhone(phone) && (
        <p className={styles.note}>این شماره نمونه است و کسی پشت خط نیست.</p>
      )}
    </div>
  );
}
