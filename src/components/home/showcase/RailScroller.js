"use client";
import { useRef } from "react";
import styles from "./showcase.module.css";

export default function RailScroller({ children, className, trackClassName }) {
  const trackRef = useRef(null);

  const move = (direction) => {
    const node = trackRef.current;
    if (!node) return;
    const rtl = getComputedStyle(node).direction === "rtl";
    const amount = Math.max(220, Math.round(node.clientWidth * 0.7));
    node.scrollBy({
      left: amount * direction * (rtl ? -1 : 1),
      behavior: "smooth",
    });
  };

  return (
    <div className={className}>
      <button
        type="button"
        className={`${styles.navBtn} ${styles.navPrev}`}
        aria-label="قبلی"
        onClick={() => move(-1)}
      />
      <button
        type="button"
        className={`${styles.navBtn} ${styles.navNext}`}
        aria-label="بعدی"
        onClick={() => move(1)}
      />
      <div ref={trackRef} className={trackClassName}>
        {children}
      </div>
    </div>
  );
}
