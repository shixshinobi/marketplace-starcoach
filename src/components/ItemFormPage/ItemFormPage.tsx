"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ItemForm } from "@/components/ItemForm/ItemForm";
import { ItemArrived } from "@/components/ItemArrived/ItemArrived";
import { NotFoundMessage } from "@/components/NotFoundMessage/NotFoundMessage";
import { NotKept } from "@/components/NotKept/NotKept";
import { Opening } from "@/components/Opening/Opening";
import { WovenTitle } from "@/components/WovenTitle/WovenTitle";
import { type Answers, nextStep, stepToShow } from "@/lib/itemForm";
import { answer, myHojreh, newStamp, publish, saveEdit, startEdit } from "@/lib/myHojreh";
import { useMyHojreh } from "@/lib/useMyHojreh";
import styles from "./ItemFormPage.module.css";

/**
 * The form with its question kept in the address, so that Back takes one question back, and its
 * answers in the browser, so that a reload loses nothing.
 */
export function ItemFormPage({ slot }: { slot: "draft" | "edit" }) {
  const params = useSearchParams();
  const mine = useMyHojreh();
  const [justDone, setJustDone] = useState<string>();

  const editedId = slot === "edit" ? params.get("item") : null;
  const isWork = (id: string | null | undefined) => mine?.works.some((work) => work.id === id);
  // The address follows a moment after the answers are gone; until then, this page knows.
  const inAddress = params.get("done");
  const done = isWork(inAddress) ? inAddress : justDone;
  if (inAddress && justDone) setJustDone(undefined);

  const isEditReady = slot === "draft" || mine?.edit?.id === editedId;
  const answers = (slot === "draft" ? mine?.draft : mine?.edit?.answers) ?? {};
  const maker = mine?.maker;
  const asked = params.get("step");
  const step = stepToShow(asked, answers, maker !== undefined);
  const isAsking = mine !== undefined && !done && isEditReady;

  useEffect(() => {
    if (mine && !done && editedId) myHojreh.update((record) => openEdit(record, editedId));
  }, [mine, done, editedId]);

  const urlOf = (to: string) => {
    const query = new URLSearchParams({ ...(editedId && { item: editedId }), step: to });
    return `?${query}`;
  };
  // An address without a question, or with one whose turn has not come, gets the right one.
  useEffect(() => {
    if (isAsking && asked !== step) window.history.replaceState(null, "", urlOf(step));
  });

  if (!mine) return <Opening />;
  if (done) return <ItemArrived id={done} isNew={slot === "draft"} />;
  if (slot === "edit" && !isWork(editedId)) return <NotFoundMessage />;
  if (!isEditReady) return <Opening />;

  const goOn = () => {
    const now = myHojreh.get();
    const given = (slot === "draft" ? now.draft : now.edit?.answers) ?? {};
    const next = nextStep(given, now.maker !== undefined);
    window.history.pushState(null, "", urlOf(next));
  };
  const save = (more: Answers) => myHojreh.update((record) => answer(record, slot, more));

  function finish() {
    const stamp = newStamp();
    myHojreh.update((record) => (slot === "draft" ? publish(record, stamp) : saveEdit(record)));
    const id = slot === "draft" ? stamp.id : editedId!;
    if (!myHojreh.get().works.some((work) => work.id === id)) return;
    setJustDone(id);
    // Not a step of its own: Back must not lead to a form that could be sent again.
    window.history.replaceState(null, "", `?done=${id}`);
  }

  return (
    <div className={styles.page}>
      <WovenTitle>{slot === "draft" ? "ساخته‌ی تازه" : "ویرایش ساخته"}</WovenTitle>
      <NotKept />
      <ItemForm
        slot={slot}
        step={step}
        answers={answers}
        maker={maker}
        hasWorks={mine.works.length > 0}
        urlOf={urlOf}
        onAnswer={(more) => {
          save(more);
          goOn();
        }}
        onMaker={(maker) => {
          myHojreh.update((record) => ({ ...record, maker }));
          goOn();
        }}
        onDescribe={(description) => save({ description })}
        onFinish={finish}
      />
    </div>
  );
}

/** Goes on with an edit of this ساخته, or starts one. */
const openEdit: typeof startEdit = (record, id) =>
  record.edit?.id === id ? record : startEdit(record, id);
