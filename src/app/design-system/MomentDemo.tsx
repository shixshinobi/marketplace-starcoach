"use client";

import { useState } from "react";
import { Button } from "@/components/Button/Button";
import { Character } from "@/components/Character/Character";
import { MomentArea } from "@/components/MomentArea/MomentArea";
import { Shamseh } from "@/components/Shamseh/Shamseh";
import styles from "./page.module.css";

const START = ["پیشکشی برای عزیزی", "یادگاری برای خودم", "خوراک خانگی", "گشتی در بازارچه"];
const WHO = ["مادر", "پدر", "همسر", "دوست", "همکار"];

export function MomentDemo() {
  const [asked, setAsked] = useState(false);
  return (
    <MomentArea
      moment={asked ? "who" : "start"}
      title={asked ? "پیشکش برای کیست؟" : "به دنبال چه هستید؟"}
      ornament={<Shamseh />}
    >
      <div className={styles.withGuide}>
        <Character pose="golab-ask" size="small" />
        <div className={styles.row}>
          {(asked ? WHO : START).map((answer) => (
            <Button key={answer} variant="quiet" onClick={() => setAsked(!asked)}>
              {answer}
            </Button>
          ))}
        </div>
      </div>
    </MomentArea>
  );
}
