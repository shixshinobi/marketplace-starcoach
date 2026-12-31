"use client";

import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Icon } from "@/components/Icon/Icon";
import { FramedPhoto } from "@/components/FramedPhoto/FramedPhoto";
import { SAMPLE_PHOTOS } from "@/data/samplePhotos";
import type { Answers } from "@/lib/itemForm";
import { shrinkPhoto } from "@/lib/shrinkPhoto";
import styles from "./ItemForm.module.css";

type PhotoStepProps = { answers: Answers; onAnswer: (more: Answers) => void };

export function PhotoStep({ answers: { photo, photoSet }, onAnswer }: PhotoStepProps) {
  const [state, setState] = useState<"waiting" | "opening" | "broken">("waiting");
  const isHere = useRef(true);
  useEffect(() => {
    isHere.current = true;
    return () => {
      isHere.current = false;
    };
  }, []);

  async function take(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setState("opening");
    try {
      const small = await shrinkPhoto(file);
      if (isHere.current) onAnswer({ photo: small, photoSet: undefined });
    } catch {
      setState("broken");
    }
    // Lets the same file be chosen again.
    input.value = "";
  }

  return (
    <>
      {photo && (
        <div className={styles.withPhoto}>
          <span className={styles.photo}>
            <FramedPhoto src={photo} srcSet={photoSet} sizes="140px" />
          </span>
          <Button onClick={() => onAnswer({ photo, photoSet })}>همین عکس خوب است</Button>
        </div>
      )}
      <div>
        <label className={styles.file}>
          <Icon name="camera" />
          {photo ? "عکس دیگری از عکس‌های خودتان" : "عکس خودتان را انتخاب کنید"}
          <input type="file" accept="image/*" onChange={take} disabled={state === "opening"} />
        </label>
        <p className={styles.note}>عکس در همین دستگاه می‌ماند و جایی فرستاده نمی‌شود.</p>
      </div>
      <p role="status">{state === "opening" ? "در حال آماده کردن عکس…" : ""}</p>
      {state === "broken" && (
        <p role="alert" className={styles.error}>
          این فایل باز نشد. عکس دیگری انتخاب کنید.
        </p>
      )}
      <div className={styles.samples}>
        <p id="samples">فقط می‌آزمایید؟ یکی از این‌ها را بردارید:</p>
        <ul aria-labelledby="samples">
          {SAMPLE_PHOTOS.map((sample) => (
            <li key={sample.id}>
              <button
                type="button"
                className={styles.sample}
                aria-label={`عکس نمونه، ${sample.name}`}
                onClick={() => onAnswer({ photo: sample.photo, photoSet: sample.photoSet })}
              >
                <FramedPhoto src={sample.photo} srcSet={sample.photoSet} sizes="140px" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
