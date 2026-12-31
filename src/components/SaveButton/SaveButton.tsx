"use client";

import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { ganjeh } from "@/lib/ganjeh";
import { useGanjeh } from "@/lib/useGanjeh";

/** Puts a ساخته in گنجه‌ی من, or takes it out. */
export function SaveButton({ itemId }: { itemId: string }) {
  const isSaved = useGanjeh()?.includes(itemId) ?? false;
  const [news, setNews] = useState("");
  return (
    <>
      <Button
        variant="quiet"
        onClick={() => {
          ganjeh.toggle(itemId);
          setNews(isSaved ? "از گنجه‌ی شما برداشته شد" : "در گنجه‌ی شما گذاشته شد");
        }}
      >
        {isSaved ? "در گنجه‌ی شماست" : "در گنجه‌ی من بگذار"}
      </Button>
      <span role="status" className="visually-hidden">
        {news}
      </span>
    </>
  );
}
