"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TbChevronDown } from "react-icons/tb";
import { PANEL_MOBILE_MQ, isPanelMobile } from "@/lib/client/panelMedia";
import styles from "./panelSelect.module.css";

const PanelSelect = ({
  value,
  onChange,
  options = [],
  placeholder = "انتخاب کنید",
  compact = false,
  "aria-label": ariaLabel,
}) => {
  const wrapRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const listId = useId();
  const selected = options.find((item) => String(item.value) === String(value));

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia(PANEL_MOBILE_MQ);
    const apply = () => setSheet(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const placeMenu = () => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const pad = 12;
    const mobile = isPanelMobile();
    const avail = window.innerWidth - pad * 2;
    const width = mobile
      ? avail
      : Math.min(avail, Math.max(rect.width, Math.min(280, avail)));
    const left = mobile
      ? pad
      : Math.min(Math.max(pad, rect.right - width), window.innerWidth - width - pad);
    const spaceBelow = window.innerHeight - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const openUp = !mobile && spaceBelow < 168 && spaceAbove > spaceBelow;
    const maxHeight = mobile
      ? Math.min(320, Math.max(160, Math.min(spaceBelow - 8, window.innerHeight * 0.45)))
      : Math.min(280, Math.max(140, openUp ? spaceAbove - 8 : spaceBelow - 8));

    if (mobile && spaceBelow < 180) {
      setMenuStyle({
        top: "auto",
        bottom: `${pad}px`,
        left: `${pad}px`,
        width: `${avail}px`,
        maxHeight: `${Math.min(320, window.innerHeight - pad * 2)}px`,
      });
      return;
    }

    setMenuStyle({
      top: openUp ? "auto" : `${rect.bottom + 6}px`,
      bottom: openUp ? `${window.innerHeight - rect.top + 6}px` : "auto",
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${Math.max(140, maxHeight)}px`,
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    placeMenu();
    const onReposition = () => placeMenu();
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, options.length]);

  useEffect(() => {
    const onDoc = (event) => {
      const inWrap = wrapRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inWrap && !inMenu) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ""}`} ref={wrapRef}>
      <button
        type="button"
        className={`${styles.trigger} ${open ? styles.open : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => {
          setOpen((prev) => !prev);
        }}
      >
        <span className={selected ? styles.value : styles.placeholder}>
          {selected?.label || placeholder}
        </span>
        <TbChevronDown />
      </button>
      {mounted &&
        open &&
        createPortal(
          <>
            {sheet ? (
              <button
                type="button"
                className={styles.overlay}
                aria-label="بستن فهرست"
                onClick={() => setOpen(false)}
              />
            ) : null}
            <ul
              ref={menuRef}
              id={listId}
              className={`${styles.menu} ${sheet ? styles.menu_sheet : ""}`}
              style={menuStyle}
              role="listbox"
              dir="rtl"
            >
              {options.map((item) => {
                const active = String(item.value) === String(value);
                return (
                  <li key={String(item.value)}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={active ? styles.option_active : styles.option}
                      onClick={() => {
                        onChange?.(item.value);
                        setOpen(false);
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>,
          document.body
        )}
    </div>
  );
};

export default PanelSelect;
