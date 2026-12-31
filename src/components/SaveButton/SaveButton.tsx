"use client";

import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { ChestIcon } from "@/components/ChestIcon/ChestIcon";
import { Swap } from "@/components/Swap/Swap";
import { ganjeh } from "@/lib/ganjeh";
import { useGanjeh } from "@/lib/useGanjeh";

/** Puts a ساخته in گنجه‌ی من, or takes it out. */
export function SaveButton({ itemId }: { itemId: string }) {
  const isSaved = useGanjeh()?.includes(itemId) ?? false;
  const [move, setMove] = useState<"in" | "out">();
  const [news, setNews] = useState("");
  return (
    <>
      <Button
        variant="quiet"
        onClick={() => {
          ganjeh.toggle(itemId);
          setMove(isSaved ? "out" : "in");
          setNews(isSaved ? "از گنجه‌ی شما برداشته شد" : "در گنجه‌ی شما گذاشته شد");
        }}
        onPointerLeave={() => setMove(undefined)}
      >
        <ChestIcon isFull={isSaved} move={move} />
        <Swap isSecond={isSaved} first="در گنجه‌ی من بگذار" second="در گنجه‌ی شماست" />
      </Button>
      <span role="status" className="visually-hidden">
        {news}
      </span>
    </>
  );
}
