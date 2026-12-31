"use client";

import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { ChestIcon } from "@/components/ChestIcon/ChestIcon";
import { ganjeh } from "@/lib/ganjeh";
import { useGanjeh } from "@/lib/useGanjeh";

/** Puts a ساخته in گنجه‌ی من, or takes it out. */
export function SaveButton({ itemId }: { itemId: string }) {
  const isSaved = useGanjeh()?.includes(itemId) ?? false;
  const [move, setMove] = useState<"in" | "out">();
  return (
    <>
      <Button
        variant="quiet"
        onClick={() => {
          ganjeh.toggle(itemId);
          setMove(isSaved ? "out" : "in");
        }}
      >
        <ChestIcon isFull={isSaved} move={move} />
        {isSaved ? "در گنجه‌ی شماست" : "در گنجه‌ی من بگذار"}
      </Button>
      <span role="status" className="visually-hidden">
        {move === "in" && "در گنجه‌ی شما گذاشته شد"}
        {move === "out" && "از گنجه‌ی شما برداشته شد"}
      </span>
    </>
  );
}
