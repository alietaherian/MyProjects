"use client";
import { useEffect, useState } from "react";
import { toFaDigits } from "@/lib/format/faNumber";
import styles from "./showcase.module.css";

const pad = (value) => String(value).padStart(2, "0");

const splitTime = (endsAt) => {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const total = Math.floor(diff / 1000);
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    done: diff <= 0,
  };
};

export default function OfferTimer({ endsAt }) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    if (!endsAt) return undefined;
    const tick = () => setTime(splitTime(endsAt));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  if (!endsAt || time?.done) return null;

  const shown = time || { hours: 0, minutes: 0, seconds: 0 };

  return (
    <div className={styles.timer} dir="ltr">
      <span>{toFaDigits(pad(shown.hours))}</span>
      <em>:</em>
      <span>{toFaDigits(pad(shown.minutes))}</span>
      <em>:</em>
      <span>{toFaDigits(pad(shown.seconds))}</span>
    </div>
  );
}
