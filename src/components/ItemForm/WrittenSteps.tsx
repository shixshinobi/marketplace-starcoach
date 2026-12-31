"use client";

import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/Button/Button";
import { Field } from "@/components/Field/Field";
import { SelectField } from "@/components/Field/SelectField";
import { CITIES, type CityId } from "@/lib/cities";
import { formatBaha, formatPhone, toPersianDigits } from "@/lib/format";
import { type Answers, isText, type Reading, readBaha, readDays } from "@/lib/itemForm";
import type { Introduction } from "@/lib/myHojreh";
import { readPhone, SAMPLE_PHONE } from "@/lib/phone";
import styles from "./ItemForm.module.css";

type StepProps = { answers: Answers; onAnswer: (more: Answers) => void };

/** The longest text that still fits a card or a line. */
const SHORT = 80;
const LONG = 200;

type StepFormProps<Name extends string> = {
  /** What is wrong with each field, in the order they stand. */
  check: (text: (name: Name) => string) => Partial<Record<Name, string>>;
  onSound: (text: (name: Name) => string) => void;
  children: (errors: Partial<Record<Name, string>>) => ReactNode;
};

/** Goes on only when every field is right; otherwise it says what is needed and goes to the first of them. */
function StepForm<Name extends string>({ check, onSound, children }: StepFormProps<Name>) {
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const form = useRef<HTMLFormElement>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const data = new FormData(form.current!);
    const text = (name: Name) => String(data.get(name) ?? "").trim();
    const found = check(text);
    const wrong = (Object.keys(found) as Name[]).filter((name) => found[name]);
    setErrors(found);
    if (wrong.length === 0) return onSound(text);
    (form.current!.elements.namedItem(wrong[0]) as HTMLElement).focus();
  }

  return (
    <form ref={form} className={styles.form} onSubmit={submit} noValidate>
      {children(errors)}
      <div className={styles.row}>
        <Button type="submit">ادامه</Button>
      </div>
    </form>
  );
}

const errorOf = (reading: Reading<unknown>) => ("error" in reading ? reading.error : undefined);

/** Only for a field that was checked. */
function valueOf<T>(reading: Reading<T>): T {
  if ("error" in reading) throw new Error(reading.error);
  return reading.value;
}

export function NameStep({ answers, onAnswer }: StepProps) {
  return (
    <StepForm<"name">
      check={(text) => ({
        name: isText(text("name")) ? undefined : "نامی کوتاه بنویسید تا خریدار آن را پیدا کند.",
      })}
      onSound={(text) => onAnswer({ name: text("name") })}
    >
      {({ name }) => (
        <Field
          name="name"
          label="نام ساخته"
          hint="مثلا کاسه‌ی آبی"
          error={name}
          defaultValue={answers.name}
          maxLength={SHORT}
          autoComplete="off"
        />
      )}
    </StepForm>
  );
}

export function BahaStep({ answers: { baha }, onAnswer }: StepProps) {
  const [text, setText] = useState(typeof baha === "number" ? toPersianDigits(baha) : "");
  const reading = readBaha(text);
  return (
    <>
      <StepForm<"baha">
        check={() => ({ baha: errorOf(reading) })}
        onSound={() => onAnswer({ baha: valueOf(reading) })}
      >
        {(errors) => (
          <div>
            <Field
              name="baha"
              label="بها به هزار تومان"
              hint="برای ۳۵۰ هزار تومان بنویسید ۳۵۰"
              // Gone as soon as it is right, before «ادامه» is pressed again.
              error={errors.baha && errorOf(reading)}
              value={text}
              onChange={(event) => setText(event.target.value)}
              inputMode="numeric"
              autoComplete="off"
            />
            <p className={styles.amount} aria-live="polite">
              {"value" in reading ? formatBaha(reading.value) : ""}
            </p>
          </div>
        )}
      </StepForm>
      <div>
        <Button variant="link" onClick={() => onAnswer({ baha: "talk" })}>
          با خریدار گفت‌وگو می‌کنم
        </Button>
      </div>
    </>
  );
}

export function DaysStep({ answers: { makingDays }, onAnswer }: StepProps) {
  return (
    <StepForm<"days">
      check={(text) => ({ days: errorOf(readDays(text("days"))) })}
      onSound={(text) => onAnswer({ makingDays: valueOf(readDays(text("days"))) })}
    >
      {({ days }) => (
        <Field
          name="days"
          label="شمار روزها"
          hint="از سفارش تا فرستادن"
          error={days}
          defaultValue={makingDays && toPersianDigits(makingDays)}
          inputMode="numeric"
          autoComplete="off"
        />
      )}
    </StepForm>
  );
}

export function FoodStep({ answers, onAnswer }: StepProps) {
  return (
    <StepForm<"ingredients" | "keepsFor">
      check={(text) => ({
        ingredients: isText(text("ingredients"))
          ? undefined
          : "مواد را بنویسید؛ شاید کسی به یکی از آن‌ها حساسیت داشته باشد.",
        keepsFor: isText(text("keepsFor")) ? undefined : "بنویسید تا چه وقت و کجا سالم می‌ماند.",
      })}
      onSound={(text) => onAnswer({ ingredients: text("ingredients"), keepsFor: text("keepsFor") })}
    >
      {({ ingredients, keepsFor }) => (
        <>
          <Field
            name="ingredients"
            label="مواد"
            hint="مثلا سیر، سرکه‌ی انگور، نمک"
            error={ingredients}
            defaultValue={answers.ingredients}
            maxLength={LONG}
            autoComplete="off"
          />
          <Field
            name="keepsFor"
            label="ماندگاری"
            hint="مثلا شش ماه در یخچال"
            error={keepsFor}
            defaultValue={answers.keepsFor}
            maxLength={SHORT}
            autoComplete="off"
          />
        </>
      )}
    </StepForm>
  );
}

type MakerStepProps = {
  maker?: Introduction;
  /** What is said to a سازنده whose other ساخته‌ها carry this name too. */
  note?: string;
  onMaker: (maker: Introduction) => void;
};

export function MakerStep({ maker, note, onMaker }: MakerStepProps) {
  const [phone, setPhone] = useState(maker ? formatPhone(maker.phone) : "");
  const isCity = (id: string) => CITIES.some((city) => city.id === id);
  return (
    <StepForm<"name" | "city" | "phone">
      check={(text) => ({
        name: isText(text("name")) ? undefined : "نامی را که خریدار باید ببیند بنویسید.",
        city: isCity(text("city")) ? undefined : "شهرتان را انتخاب کنید.",
        phone: errorOf(readPhone(phone)),
      })}
      onSound={(text) =>
        onMaker({
          name: text("name"),
          city: text("city") as CityId,
          phone: valueOf(readPhone(phone)),
        })
      }
    >
      {(errors) => (
        <>
          {note && <p>{note}</p>}
          <Field
            name="name"
            label="نام شما"
            hint="حجره‌تان با همین نام باز می‌شود"
            error={errors.name}
            defaultValue={maker?.name}
            maxLength={30}
            autoComplete="given-name"
          />
          <SelectField
            name="city"
            label="شهر شما"
            error={errors.city}
            defaultValue={maker?.city ?? ""}
          >
            <option value="">انتخاب کنید</option>
            {CITIES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <div>
            <Field
              name="phone"
              label="شماره‌ی تماس"
              hint="این نسخه نمونه است: شماره فقط در همین مرورگر می‌ماند و فرستاده نمی‌شود."
              error={errors.phone && errorOf(readPhone(phone))}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              type="tel"
              dir="ltr"
              autoComplete="tel"
            />
            <Button variant="link" onClick={() => setPhone(formatPhone(SAMPLE_PHONE))}>
              شماره‌ی نمونه بگذار
            </Button>
          </div>
        </>
      )}
    </StepForm>
  );
}
