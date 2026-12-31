"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/Button/Button";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { TextArea } from "@/components/Field/TextArea";
import { FramedPhoto } from "@/components/FramedPhoto/FramedPhoto";
import { CATEGORIES } from "@/lib/categories";
import { cityName } from "@/lib/cities";
import { formatBaha, formatPhone, toPersianDigits } from "@/lib/format";
import type { Answers, Step } from "@/lib/itemForm";
import type { MyMaker } from "@/lib/myHojreh";
import styles from "./ItemForm.module.css";

type ItemPreviewProps = {
  answers: Answers;
  maker: MyMaker;
  urlOf: (step: Step) => string;
  onDescribe: (description: string) => void;
  finish: { label: string; onFinish: () => void };
};

/** Everything that was answered, as a خریدار will see it, with a way to change each. */
export function ItemPreview({ answers, maker, urlOf, onDescribe, finish }: ItemPreviewProps) {
  const { photo, photoSet, name, category, baha, readiness, makingDays, shipping } = answers;
  const rows: [step: Step, label: string, value: ReactNode][] = [
    ["name", "نام", name],
    ["category", "دسته", CATEGORIES.find(({ id }) => id === category)?.label],
    ["baha", "بها", formatBaha(baha === "talk" ? undefined : baha)],
    [
      "readiness",
      "وضعیت",
      readiness === "ready" ? "آماده" : `سفارشی، ${toPersianDigits(makingDays!)} روزه`,
    ],
    [
      "shipping",
      "ارسال",
      shipping === "iran" ? "به همه‌ی ایران" : `فقط در ${cityName(maker.city)}`,
    ],
  ];
  if (category === "food") {
    rows.push([
      "food",
      "مواد و ماندگاری",
      <>
        {answers.ingredients}
        <br />
        {answers.keepsFor}
      </>,
    ]);
  }
  rows.push([
    "maker",
    "معرفی شما",
    <>
      {maker.name}، {cityName(maker.city)}، <bdi dir="ltr">{formatPhone(maker.phone)}</bdi>
    </>,
  ]);

  return (
    <div className={styles.preview}>
      <div className={styles.previewPhoto}>
        <FramedPhoto src={photo} srcSet={photoSet} sizes="(min-width: 768px) 320px, 80vw" />
        <Change url={urlOf("photo")} what="عکس" />
      </div>
      <div className={styles.form}>
        <dl className={styles.rows}>
          {rows.map(([step, label, value]) => (
            <div key={step} className={styles.answer}>
              <dt>{label}</dt>
              <dd>{value}</dd>
              <dd>
                <Change url={urlOf(step)} what={label} />
              </dd>
            </div>
          ))}
        </dl>
        <TextArea
          label="توضیح ساخته (اختیاری)"
          hint="از چه ساخته شده، چه اندازه‌ای دارد و چه چیزش خاص است؟"
          maxLength={600}
          value={answers.description ?? ""}
          onChange={(event) => onDescribe(event.target.value)}
        />
        <div>
          <Button onClick={finish.onFinish}>{finish.label}</Button>
        </div>
      </div>
    </div>
  );
}

const Change = ({ url, what }: { url: string; what: string }) => (
  <ButtonLink href={url} variant="link" stays>
    عوض کردن <span className="visually-hidden">{what}</span>
  </ButtonLink>
);
