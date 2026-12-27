"use client";
import { FaChevronUp, FaChevronDown } from "react-icons/fa6";
import styles from "./numberStepper.module.css";

const NumberStepper = ({
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  placeholder = "",
  name,
}) => {
  const clamp = (next) => {
    let num = next;
    if (min !== undefined && min !== null) num = Math.max(Number(min), num);
    if (max !== undefined && max !== null) num = Math.min(Number(max), num);
    return num;
  };

  const bump = (dir) => {
    const base = Number(value);
    const current = Number.isNaN(base) ? Number(min) || 0 : base;
    onChange(String(clamp(current + dir * step)));
  };

  return (
    <div className={styles.wrap}>
      <input
        name={name}
        type="text"
        inputMode="numeric"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d]/g, "");
          if (raw === "") {
            onChange("");
            return;
          }
          onChange(String(clamp(Number(raw))));
        }}
      />
      <div className={styles.spinners}>
        <button type="button" aria-label="افزایش" onClick={() => bump(1)}>
          <FaChevronUp />
        </button>
        <button type="button" aria-label="کاهش" onClick={() => bump(-1)}>
          <FaChevronDown />
        </button>
      </div>
    </div>
  );
};

export default NumberStepper;
