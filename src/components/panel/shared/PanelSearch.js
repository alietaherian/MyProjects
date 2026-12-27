"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoIosSearch } from "react-icons/io";
import { searchPanelShortcuts } from "@/lib/client/panelNav";
import styles from "./panelSearch.module.css";

const PanelSearch = ({ variant = "user", role }) => {
  const router = useRouter();
  const boxRef = useRef(null);
  const resultsRef = useRef(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [menuStyle, setMenuStyle] = useState({ top: 0, left: 12, width: 300 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const placeMenu = () => {
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const pad = 12;
    const width = Math.min(Math.max(rect.width, 240), window.innerWidth - pad * 2);
    const left = Math.min(Math.max(pad, rect.left), window.innerWidth - width - pad);
    setMenuStyle({
      top: Math.min(rect.bottom + 8, window.innerHeight - 80),
      left,
      width,
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [open, results.length]);

  useEffect(() => {
    const q = query.trim();
    const pages = searchPanelShortcuts(variant, q, role);
    setResults(pages);

    if (q.length < 2) {
      setSearching(false);
      return undefined;
    }

    let ignore = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      let remote = [];
      try {
        const endpoint =
          variant === "admin"
            ? `/api/p-admin/search?q=${encodeURIComponent(q)}`
            : `/api/p-user/search?q=${encodeURIComponent(q)}`;
        const res = await fetch(endpoint, { credentials: "include" });
        const data = res.ok ? await res.json() : { results: [] };
        remote = data.results || [];
      } catch {
        remote = [];
      }
      if (ignore) return;
      const merged = [...pages];
      remote.forEach((row) => {
        if (!merged.some((item) => item.id === row.id || (item.href === row.href && item.label === row.label))) {
          merged.push(row);
        }
      });
      setResults(merged);
      setSearching(false);
      setOpen(true);
    }, 220);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query, variant, role]);

  useEffect(() => {
    const onDoc = (event) => {
      const inBox = boxRef.current && boxRef.current.contains(event.target);
      const inResults = resultsRef.current && resultsRef.current.contains(event.target);
      if (!inBox && !inResults) setOpen(false);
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

  const submit = (event) => {
    event.preventDefault();
    if (results[0]?.href) {
      setOpen(false);
      setQuery("");
      router.push(results[0].href);
    }
  };

  const placeholder =
    variant === "admin"
      ? "جستجوی محصول، سفارش، کاربر یا صفحات پنل..."
      : "جستجوی سفارش، تیکت یا صفحات حساب...";

  const showMenu = open && mounted;

  return (
    <form className={styles.search} onSubmit={submit} ref={boxRef} data-panel-search>
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          placeMenu();
          setOpen(true);
        }}
        placeholder={placeholder}
        autoComplete="off"
      />
      <button type="submit" aria-label="جستجو">
        <IoIosSearch />
      </button>
      {showMenu &&
        createPortal(
          <div
            ref={resultsRef}
            className={styles.results}
            style={{ top: menuStyle.top, left: menuStyle.left, width: menuStyle.width }}
            dir="rtl"
          >
            {searching && results.length === 0 && query.trim().length >= 2 ? (
              <p className={styles.empty}>در حال جستجو…</p>
            ) : results.length === 0 ? (
              <p className={styles.empty}>نتیجه‌ای پیدا نشد</p>
            ) : (
              results.map((row) => (
                <Link
                  key={row.id}
                  href={row.href}
                  onClick={() => {
                    setOpen(false);
                    setQuery("");
                  }}
                >
                  <em>{row.group}</em>
                  <span>{row.label}</span>
                </Link>
              ))
            )}
          </div>,
          document.body
        )}
    </form>
  );
};

export default PanelSearch;
