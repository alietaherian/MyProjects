"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { TbSpeakerphone } from "react-icons/tb";
import { toFaDigits } from "@/lib/format/faNumber";
import { isAnnouncementVisible } from "@/lib/catalog/homeSettings";
import styles from "./announcementBar.module.css";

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

const BarTimer = ({ endsAt }) => {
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
    <span className={styles.timer} dir="ltr">
      <span>{toFaDigits(pad(shown.hours))}</span>
      <em>:</em>
      <span>{toFaDigits(pad(shown.minutes))}</span>
      <em>:</em>
      <span>{toFaDigits(pad(shown.seconds))}</span>
    </span>
  );
};

const AnnouncementBar = ({ settings }) => {
  const [now, setNow] = useState(() => Date.now());
  const visible = isAnnouncementVisible(settings, now);
  const showTimer = !!(settings?.announceTimerActive && settings?.announceEndsAt);

  useEffect(() => {
    if (!showTimer) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [showTimer, settings?.announceEndsAt]);

  if (!visible) return null;

  const inner = (
    <div className={styles.bar}>
      <TbSpeakerphone className={styles.icon} aria-hidden="true" />
      {settings.announceText ? (
        <span className={styles.text}>{settings.announceText}</span>
      ) : null}
      {settings.announceHighlight ? (
        <strong className={styles.highlight}>{settings.announceHighlight}</strong>
      ) : null}
      {showTimer ? <BarTimer endsAt={settings.announceEndsAt} /> : null}
    </div>
  );

  const wrapClass = `${styles.wrap} ${
    settings.announceTone === "wine" ? styles.tone_wine : styles.tone_forest
  }`;

  if (settings.announceHref) {
    return (
      <div className={wrapClass}>
        <Link href={settings.announceHref} className={styles.link}>
          {inner}
        </Link>
      </div>
    );
  }

  return <div className={wrapClass}>{inner}</div>;
};

export default AnnouncementBar;
