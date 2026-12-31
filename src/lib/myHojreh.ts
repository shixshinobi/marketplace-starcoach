import { CITIES, type CityId } from "./cities";
import type { CategoryId } from "./categories";
import type { Item } from "./item";
import { type Answers, isPhone, nextStep } from "./itemForm";
import type { Craft, Maker } from "./maker";
import { createStored } from "./stored";

/** Who has a حجره in this browser. */
export type MyMaker = { name: string; city: CityId; phone: string };
type Work = { id: string; publishedAt: string; answers: Answers };

/** Everything a سازنده has put in this browser. It never leaves it. */
export type MyHojreh = {
  maker?: MyMaker;
  works: readonly Work[];
  /** The ساخته‌ی نیمه‌کاره. */
  draft?: Answers;
  /** Changes to a published ساخته that are not saved yet. */
  edit?: { id: string; answers: Answers };
};

/** The id of the سازنده of this browser; a sample سازنده never has it. */
export const MINE = "mine";
const PREFIX = "my-";
/** Whether only the browser can know this ساخته. */
export const isMyItem = (id: string) => id.startsWith(PREFIX);
export const newStamp = (now = new Date()) => ({
  id: `${PREFIX}${now.getTime().toString(36)}`,
  publishedAt: now.toISOString(),
});

export function answer(record: MyHojreh, slot: "draft" | "edit", more: Answers): MyHojreh {
  if (slot === "draft") return { ...record, draft: { ...record.draft, ...more } };
  if (!record.edit) return record;
  return { ...record, edit: { ...record.edit, answers: { ...record.edit.answers, ...more } } };
}

export function publish(record: MyHojreh, stamp: { id: string; publishedAt: string }): MyHojreh {
  const { draft, ...rest } = record;
  if (!draft || nextStep(draft, record.maker !== undefined) !== "preview") return record;
  return { ...rest, works: [...record.works, { ...stamp, answers: draft }] };
}

export function startOver({ draft, ...rest }: MyHojreh): MyHojreh {
  return rest;
}

export function startEdit(record: MyHojreh, id: string): MyHojreh {
  const work = record.works.find((each) => each.id === id);
  return work ? { ...record, edit: { id, answers: work.answers } } : record;
}

export function saveEdit(record: MyHojreh): MyHojreh {
  const { edit, ...rest } = record;
  if (!edit || nextStep(edit.answers, true) !== "preview") return record;
  return {
    ...rest,
    works: record.works.map((work) =>
      work.id === edit.id ? { ...work, answers: edit.answers } : work,
    ),
  };
}

export function remove(record: MyHojreh, id: string): MyHojreh {
  const { edit, ...rest } = record;
  return {
    ...rest,
    works: record.works.filter((work) => work.id !== id),
    ...(edit && edit.id !== id && { edit }),
  };
}

/** The works as every other ساخته in the ویترین. */
export function myItems({ maker, works }: MyHojreh): readonly Item[] {
  if (!maker) return [];
  return works.map(({ id, publishedAt, answers }) => toItem(answers, { id, publishedAt, maker }));
}

/** `answers` must be complete. */
export function toItem(
  answers: Answers,
  { id, publishedAt, maker }: { id: string; publishedAt: string; maker: MyMaker },
): Item {
  const { photo, photoSet, name, category, baha, readiness, shipping } = answers;
  const isFood = category === "food";
  return {
    id,
    publishedAt,
    makerId: MINE,
    city: maker.city,
    photo,
    photoSet,
    name: name!.trim(),
    category: category!,
    baha: baha === "talk" ? undefined : baha,
    readiness: readiness!,
    makingDays: readiness === "made-to-order" ? answers.makingDays : undefined,
    shipping: shipping!,
    description: answers.description?.trim() || undefined,
    food: isFood
      ? { ingredients: answers.ingredients!.trim(), keepsFor: answers.keepsFor!.trim() }
      : undefined,
  };
}

const CRAFT_OF: Record<CategoryId, Craft> = {
  jewellery: "girih",
  pottery: "tiles",
  textiles: "kilim",
  "wood-leather": "khatam",
  decor: "termeh",
  food: "ghalamkar",
};

/** Their حجره: a newcomer's, whose craft is that of their first ساخته. */
export function myMaker({ maker, works }: MyHojreh): Maker | undefined {
  if (!maker) return undefined;
  const first = works[0]?.answers.category;
  return { id: MINE, ...maker, craft: first ? CRAFT_OF[first] : "girih", hasSeal: false };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Trusts nothing: what was saved may be from an older version, or changed by hand. */
export function readMyHojreh(saved: unknown): MyHojreh {
  if (!isObject(saved) || !Array.isArray(saved.works)) return { works: [] };
  const { maker, works, draft, edit } = saved as Record<string, unknown> & { works: unknown[] };
  return {
    works: works.filter(isWork),
    ...(isMaker(maker) && { maker }),
    ...(isAnswers(draft) && { draft }),
    ...(isObject(edit) &&
      typeof edit.id === "string" &&
      isAnswers(edit.answers) && { edit: { id: edit.id, answers: edit.answers } }),
  };
}

/** Of the right kind; whether each is a sound answer is for `nextStep` to say. */
const isAnswers = (answers: unknown): answers is Answers =>
  isObject(answers) &&
  ["string", "undefined"].includes(typeof answers.description) &&
  Object.values(answers).every((value) => ["string", "number"].includes(typeof value));

const isWork = (work: unknown): work is Work =>
  isObject(work) &&
  typeof work.id === "string" &&
  typeof work.publishedAt === "string" &&
  isAnswers(work.answers) &&
  nextStep(work.answers, true) === "preview";

const isMaker = (maker: unknown): maker is MyMaker =>
  isObject(maker) &&
  typeof maker.name === "string" &&
  maker.name.trim() !== "" &&
  CITIES.some(({ id }) => id === maker.city) &&
  typeof maker.phone === "string" &&
  isPhone(maker.phone);

export const createMyHojreh = (storage: () => Pick<Storage, "getItem" | "setItem">) =>
  createStored("my-hojreh", readMyHojreh, storage);

export const myHojreh = createMyHojreh(() => window.localStorage);
