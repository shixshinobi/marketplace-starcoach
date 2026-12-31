"use client";

import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { Choices } from "@/components/Choices/Choices";
import { ItemThumb } from "@/components/ItemThumb/ItemThumb";
import { MomentArea } from "@/components/MomentArea/MomentArea";
import { StepCount } from "@/components/StepCount/StepCount";
import { CATEGORIES } from "@/lib/categories";
import { cityName } from "@/lib/cities";
import { formatBaha } from "@/lib/format";
import { type Answers, bahaOf, previousStep, progress, type Step } from "@/lib/itemForm";
import type { Introduction, Slot } from "@/lib/myHojreh";
import styles from "./ItemForm.module.css";
import { ItemPreview } from "./ItemPreview";
import { PhotoStep } from "./PhotoStep";
import { BahaStep, DaysStep, FoodStep, MakerStep, NameStep } from "./WrittenSteps";

type ItemFormProps = {
  slot: Slot;
  step: Step | "preview";
  answers: Answers;
  maker?: Introduction;
  hasWorks: boolean;
  urlOf: (step: Step) => string;
  /** A sound answer, after which the next question comes. */
  onAnswer: (more: Answers) => void;
  onMaker: (maker: Introduction) => void;
  onDescribe: (description: string) => void;
  onFinish: () => void;
};

/** One question at a time about a ساخته, and at the end what it will look like. */
export function ItemForm(props: ItemFormProps) {
  const { step, answers, maker, urlOf } = props;
  const [title, content] = ask(props);
  const hasMaker = maker !== undefined;
  const count = step === "preview" ? undefined : progress(step, answers, hasMaker);
  const before = step === "preview" ? undefined : previousStep(step, answers, hasMaker);
  return (
    <>
      {count && <StepCount {...count} />}
      <MomentArea moment={step} title={title}>
        {step !== "preview" && step !== "photo" && (
          <ItemThumb answers={answers}>
            {answers.baha !== undefined && <span>{formatBaha(bahaOf(answers))}</span>}
          </ItemThumb>
        )}
        <div data-fresh className={styles.content}>
          {content}
        </div>
        {count && before && (
          <div>
            <ButtonLink href={urlOf(before)} variant="link" stays>
              پرسش قبل
            </ButtonLink>
          </div>
        )}
      </MomentArea>
    </>
  );
}

const finishLabel = (slot: Slot) => (slot === "draft" ? "گذاشتن در ویترین" : "ثبت تغییرها");

const READINESS = [
  { id: "ready", label: "آماده است" },
  { id: "made-to-order", label: "به سفارش می‌سازم" },
] as const;

function ask(props: ItemFormProps): [title: string, content: ReactNode] {
  const { slot, step, answers, maker, hasWorks, urlOf } = props;
  const { onAnswer, onMaker, onDescribe, onFinish } = props;
  switch (step) {
    case "photo":
      return ["عکس ساخته را بگذارید", <PhotoStep key={step} answers={answers} onAnswer={onAnswer} />];
    case "name":
      return ["نامش را چه می‌گذارید؟", <NameStep key={step} answers={answers} onAnswer={onAnswer} />];
    case "category":
      return [
        "در کدام دسته است؟",
        <Choices
          key={step}
          options={CATEGORIES.map((each) => ({ ...each, icon: each.id }))}
          chosen={answers.category}
          onChoose={(category) => onAnswer({ category })}
        />,
      ];
    case "baha":
      return [
        `بهای «${answers.name}» چند است؟`,
        <BahaStep key={step} answers={answers} onAnswer={onAnswer} />,
      ];
    case "readiness":
      return [
        "آماده است یا به سفارش می‌سازید؟",
        <Choices
          key={step}
          options={READINESS}
          chosen={answers.readiness}
          onChoose={(readiness) => onAnswer({ readiness })}
        />,
      ];
    case "days":
      return [
        "چند روزه آماده می‌شود؟",
        <DaysStep key={step} answers={answers} onAnswer={onAnswer} />,
      ];
    case "shipping":
      return [
        "به کجا می‌فرستید؟",
        <Choices
          key={step}
          options={[
            { id: "iran", label: "به همه‌ی ایران" },
            { id: "city", label: maker ? `فقط در ${cityName(maker.city)}` : "فقط در شهر خودم" },
          ]}
          chosen={answers.shipping}
          onChoose={(shipping) => onAnswer({ shipping })}
        />,
      ];
    case "food":
      return [
        "از چه درست شده و تا کی می‌ماند؟",
        <FoodStep key={step} answers={answers} onAnswer={onAnswer} />,
      ];
    case "maker":
      return [
        "خریدار شما را چگونه بشناسد؟",
        <MakerStep
          key={step}
          maker={maker}
          note={
            hasWorks
              ? `پس از «${finishLabel(slot)}»، برای همه‌ی ساخته‌هایتان عوض می‌شود.`
              : undefined
          }
          onMaker={onMaker}
        />,
      ];
    case "preview":
      return [
        "در ویترین چنین دیده می‌شود",
        <ItemPreview
          key={step}
          answers={answers}
          maker={maker!}
          urlOf={urlOf}
          onDescribe={onDescribe}
          finish={{ label: finishLabel(slot), onFinish }}
        />,
      ];
  }
}
