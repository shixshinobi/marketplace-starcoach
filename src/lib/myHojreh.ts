import { CITIES, type CityId } from "./cities";
import type { CategoryId } from "./categories";
import type { Item } from "./item";
import { type Answers, bahaOf, isText, nextStep } from "./itemForm";
import type { Craft, Maker } from "./maker";
import { isPhone } from "./phone";
import { createStored } from "./stored";

/** How a سازنده introduced themselves. */
export type Introduction = { name: string; city: CityId; phone: string };
type Work = { id: string; publishedAt: string; answers: Answers };

/** What waits for a button before anyone else sees it. */
type Unsaved = { answers: Answers; maker?: Introduction };

/** Everything a سازنده has put in this browser. It never leaves it. */
export type MyHojreh = {
  /** Known from their first ساخته on. */
  maker?: Introduction;
  works: readonly Work[];
  /** The ساخته‌ی نیمه‌کاره. */
  draft?: Unsaved;
  /** By the id of a published ساخته, only what was changed. Each has its own, as tabs may edit two at once. */
  edits?: Readonly<Record<string, Unsaved>>;
};

/** What the form works on: a new ساخته, or a published one. */
export type Slot = "draft" | { edit: string };

/** The id of the سازنده of this browser; a sample سازنده never has it. */
export const MINE = "mine";
const PREFIX = "my-";
/** Whether only the browser can know this ساخته. */
export const isMyItem = (id: string) => id.startsWith(PREFIX);
export const newStamp = (now = new Date()) => ({
  id: `${PREFIX}${now.getTime().toString(36)}`,
  publishedAt: now.toISOString(),
});

const unsavedIn = (record: MyHojreh, slot: Slot): Unsaved | undefined =>
  slot === "draft" ? record.draft : record.edits?.[slot.edit];

/** The answers as the form shows them, with the changes that are not saved yet. */
export function answersIn(record: MyHojreh, slot: Slot): Answers {
  const published =
    slot === "draft" ? undefined : record.works.find(({ id }) => id === slot.edit)?.answers;
  return { ...published, ...unsavedIn(record, slot)?.answers };
}

/** The introduction as the form shows it. */
export const makerIn = (record: MyHojreh, slot: Slot): Introduction | undefined =>
  unsavedIn(record, slot)?.maker ?? record.maker;

function change(record: MyHojreh, slot: Slot, more: Partial<Unsaved>): MyHojreh {
  const before = unsavedIn(record, slot);
  const after: Unsaved = {
    ...before,
    ...more,
    answers: { ...before?.answers, ...more.answers },
  };
  if (slot === "draft") return { ...record, draft: after };
  return { ...record, edits: { ...record.edits, [slot.edit]: after } };
}

export const answer = (record: MyHojreh, slot: Slot, answers: Answers) =>
  change(record, slot, { answers });

export const introduce = (record: MyHojreh, slot: Slot, maker: Introduction) =>
  change(record, slot, { maker });

const isComplete = (record: MyHojreh, slot: Slot) =>
  nextStep(answersIn(record, slot), makerIn(record, slot) !== undefined) === "preview";

export function publish(record: MyHojreh, stamp: { id: string; publishedAt: string }): MyHojreh {
  const { draft, ...rest } = record;
  if (!draft || !isComplete(record, "draft")) return record;
  return {
    ...rest,
    maker: makerIn(record, "draft"),
    works: [...record.works, { ...stamp, answers: draft.answers }],
  };
}

export function startOver({ draft, ...rest }: MyHojreh): MyHojreh {
  return rest;
}

/** Forgets the changes to a ساخته that were left without saving. */
export function startEdit(record: MyHojreh, id: string): MyHojreh {
  const { [id]: left, ...edits } = record.edits ?? {};
  return left ? { ...record, edits } : record;
}

export function saveEdit(record: MyHojreh, id: string): MyHojreh {
  const slot = { edit: id };
  if (!unsavedIn(record, slot) || !isComplete(record, slot)) return record;
  return {
    ...startEdit(record, id),
    maker: makerIn(record, slot),
    works: record.works.map((work) =>
      work.id === id ? { ...work, answers: answersIn(record, slot) } : work,
    ),
  };
}

export const remove = (record: MyHojreh, id: string): MyHojreh => ({
  ...startEdit(record, id),
  works: record.works.filter((work) => work.id !== id),
});

/** The works as every other ساخته in the ویترین. */
export function myItems({ maker, works }: MyHojreh): readonly Item[] {
  if (!maker) return [];
  return works.map(({ id, publishedAt, answers }) => toItem(answers, { id, publishedAt, maker }));
}

/** `answers` must be complete. */
function toItem(
  answers: Answers,
  { id, publishedAt, maker }: { id: string; publishedAt: string; maker: Introduction },
): Item {
  const { photo, name, category, readiness, shipping } = answers;
  const isFood = category === "food";
  return {
    id,
    publishedAt,
    makerId: MINE,
    city: maker.city,
    photo,
    name: name!.trim(),
    category: category!,
    baha: bahaOf(answers),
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

/** Their حجره: a تازه‌وارد, whose هنر is that of their first ساخته. */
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
  const { maker, works, draft, edits } = saved as Record<string, unknown> & { works: unknown[] };
  const sound = isObject(edits) ? Object.entries(edits).filter(([, edit]) => isUnsaved(edit)) : [];
  return {
    works: works.filter(isWork),
    ...(isIntroduction(maker) && { maker }),
    ...(isUnsaved(draft) && { draft }),
    ...(sound.length > 0 && { edits: Object.fromEntries(sound) as MyHojreh["edits"] }),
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

const isIntroduction = (maker: unknown): maker is Introduction =>
  isObject(maker) &&
  isText(maker.name) &&
  CITIES.some(({ id }) => id === maker.city) &&
  typeof maker.phone === "string" &&
  isPhone(maker.phone);

const isUnsaved = (unsaved: unknown): unsaved is Unsaved =>
  isObject(unsaved) &&
  isAnswers(unsaved.answers) &&
  (unsaved.maker === undefined || isIntroduction(unsaved.maker));

export const createMyHojreh = (storage: () => Pick<Storage, "getItem" | "setItem">) =>
  createStored("my-hojreh", readMyHojreh, storage);

export const myHojreh = createMyHojreh(() => window.localStorage);
