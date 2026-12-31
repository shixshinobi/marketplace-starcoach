"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ItemArrived } from "@/components/ItemArrived/ItemArrived";
import { ItemForm } from "@/components/ItemForm/ItemForm";
import { NotFoundMessage } from "@/components/NotFoundMessage/NotFoundMessage";
import { NotKept } from "@/components/NotKept/NotKept";
import { Opening } from "@/components/Opening/Opening";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { nextStep, stepToShow } from "@/lib/itemForm";
import {
  answer,
  answersIn,
  introduce,
  makerIn,
  type MyHojreh,
  myHojreh,
  newStamp,
  publish,
  type Slot,
  saveEdit,
} from "@/lib/myHojreh";
import { useMyHojreh } from "@/lib/useMyHojreh";
import styles from "./ItemFormPage.module.css";

/**
 * The form with its question kept in the address, so that Back takes one question back, and its
 * answers in the browser, so that a reload loses nothing.
 */
export function ItemFormPage({ isNew }: { isNew: boolean }) {
  const params = useSearchParams();
  const mine = useMyHojreh();
  const [justDone, setJustDone] = useState<string>();

  const editedId = params.get("item") ?? "";
  const slot: Slot = isNew ? "draft" : { edit: editedId };
  const isWork = (id: string | null | undefined) => mine?.works.some((work) => work.id === id);
  // The address follows a moment after the answers are gone; until then, this page knows.
  const inAddress = params.get("done");
  const done = isWork(inAddress) ? inAddress : justDone;
  if (inAddress && justDone) setJustDone(undefined);

  const asked = params.get("step");
  const answers = mine ? answersIn(mine, slot) : {};
  const maker = mine && makerIn(mine, slot);
  const step = stepToShow(asked, answers, maker !== undefined);
  const isAsking = mine !== undefined && !done && (isNew || isWork(editedId));

  const urlOf = (to: string) =>
    `?${new URLSearchParams({ ...(!isNew && { item: editedId }), step: to })}`;
  // An address without a question, or with one whose turn has not come, gets the right one.
  useEffect(() => {
    if (isAsking && asked !== step) window.history.replaceState(null, "", urlOf(step));
  });

  if (!mine) return <Opening />;
  if (done) return <ItemArrived id={done} isNew={isNew} />;
  if (!isAsking) return <NotFoundMessage />;

  function goOnWith(change: (record: MyHojreh) => MyHojreh) {
    myHojreh.update(change);
    const now = myHojreh.get();
    const next = nextStep(answersIn(now, slot), makerIn(now, slot) !== undefined);
    window.history.pushState(null, "", urlOf(next));
  }

  function finish() {
    const stamp = newStamp();
    const id = isNew ? stamp.id : editedId;
    myHojreh.update((record) => (isNew ? publish(record, stamp) : saveEdit(record, id)));
    if (!myHojreh.get().works.some((work) => work.id === id)) return;
    setJustDone(id);
    // Not a step of its own: Back must not lead to a form that could be sent again.
    window.history.replaceState(null, "", `?done=${id}`);
  }

  return (
    <div className={styles.page}>
      <WovenTitle>{isNew ? "ساخته‌ی تازه" : "ویرایش ساخته"}</WovenTitle>
      <NotKept />
      <ItemForm
        slot={slot}
        step={step}
        answers={answers}
        maker={maker}
        hasWorks={mine.works.length > 0}
        urlOf={urlOf}
        onAnswer={(more) => goOnWith((record) => answer(record, slot, more))}
        onMaker={(introduction) => goOnWith((record) => introduce(record, slot, introduction))}
        onDescribe={(description) =>
          myHojreh.update((record) => answer(record, slot, { description }))
        }
        onFinish={finish}
      />
    </div>
  );
}
