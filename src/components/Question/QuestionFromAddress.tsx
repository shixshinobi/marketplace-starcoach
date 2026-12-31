"use client";

import { useSearchParams } from "next/navigation";
import { readGiftAnswers } from "@/lib/gifts";
import type { Item } from "@/lib/item";
import { Question } from "./Question";

/** The question, with its answers kept in the address, so that Back takes one step back. */
export function QuestionFromAddress({ items }: { items: readonly Item[] }) {
  return <Question answers={readGiftAnswers(useSearchParams())} items={items} />;
}
