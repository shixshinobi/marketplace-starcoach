"use client";

import { useState } from "react";
import { Choices } from "@/components/Choices/Choices";
import { CATEGORIES, type CategoryId } from "@/lib/categories";

export function ChoicesDemo() {
  const [chosen, setChosen] = useState<CategoryId>("pottery");
  return (
    <Choices
      options={CATEGORIES.map((each) => ({ ...each, icon: each.id }))}
      chosen={chosen}
      onChoose={setChosen}
    />
  );
}
