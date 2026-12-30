export type Readiness = "ready" | "made-to-order";

/** A ساخته: one handmade or home-made thing from one سازنده. */
export type Item = {
  id: string;
  name: string;
  /** In thousands of toman. Missing means بها با گفت‌وگو. */
  baha?: number;
  photo?: string;
  readiness: Readiness;
};
