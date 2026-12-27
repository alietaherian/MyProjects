"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { IoIosNotifications } from "react-icons/io";
import { IoClose } from "react-icons/io5";
import {
  FaComments,
  FaEnvelope,
  FaShoppingBag,
  FaUsers,
  FaBoxOpen,
} from "react-icons/fa";
import { MdSms } from "react-icons/md";
import { faNum } from "@/lib/format/faNumber";
import { PanelMenuButton } from "@/components/panel/shared/PanelMobileMenu";
import PanelSearch from "@/components/panel/shared/PanelSearch";
import { PANEL_MOBILE_MQ, isPanelMobile } from "@/lib/client/panelMedia";
import styles from "./topbar.module.css";

const SEEN_KEY = "p-admin-seen-notifs";

const TYPE_ICON = {
  comment: FaComments,
  ticket: MdSms,
  order: FaShoppingBag,
  contact: FaEnvelope,
  user: FaUsers,
  stock: FaBoxOpen,
};

const roleLabel = (role) => (role === "ADMIN" ? "ادمین" : "کاربر");

const readSeen = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
    return Array.isArray(raw) ? raw.map(String) : [];
  } catch {
    return [];
  }
};

const formatWhen = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString("fa-IR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

const Topbar = ({ user, onOpenMenu }) => {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [seen, setSeen] = useState([]);
  const [boxOpen, setBoxOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);
  const bellRef = useRef(null);
  const panelRef = useRef(null);

  const name = user?.name || "ادمین";
  const avatar = user?.img || "/images/Profile-2.png";

  const loadNotifs = useCallback(async () => {
    try {
      const res = await fetch("/api/p-admin/notifications", { credentials: "include" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      setItems([]);
    }
  }, []);

  const placePanel = useCallback(() => {
    if (!bellRef.current) return;
    if (isPanelMobile()) {
      setPanelStyle(null);
      return;
    }
    const rect = bellRef.current.getBoundingClientRect();
    const width = Math.min(460, window.innerWidth - 24);
    const left = Math.min(
      Math.max(12, rect.right - width),
      window.innerWidth - width - 12
    );
    setPanelStyle({
      top: `${rect.bottom + 8}px`,
      left: `${left}px`,
      width: `${width}px`,
      right: "auto",
      bottom: "auto",
    });
  }, []);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia(PANEL_MOBILE_MQ);
    const apply = () => setSheet(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    setSeen(readSeen());
    loadNotifs();
    const onFocus = () => loadNotifs();
    window.addEventListener("focus", onFocus);
    const timer = setInterval(loadNotifs, 90000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(timer);
    };
  }, [loadNotifs]);

  useEffect(() => {
    if (!boxOpen) return undefined;
    placePanel();
    const prevOverflow = document.body.style.overflow;
    if (isPanelMobile()) document.body.style.overflow = "hidden";
    window.addEventListener("resize", placePanel);
    window.addEventListener("scroll", placePanel, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("resize", placePanel);
      window.removeEventListener("scroll", placePanel, true);
    };
  }, [boxOpen, placePanel]);

  useEffect(() => {
    const onDoc = (event) => {
      const inBell = bellRef.current?.contains(event.target);
      const inPanel = panelRef.current?.contains(event.target);
      if (!inBell && !inPanel) setBoxOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        setBoxOpen(false);
        setActiveItem(null);
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const visibleItems = useMemo(
    () => items.filter((item) => !item.dismissible || !seen.includes(item.id)),
    [items, seen]
  );

  const unread = visibleItems.length;

  const markSeen = (id) => {
    const next = [...new Set([...seen, String(id)])];
    setSeen(next);
    localStorage.setItem(SEEN_KEY, JSON.stringify(next));
  };

  const markAllSeen = () => {
    const next = [...new Set([...seen, ...items.filter((row) => row.dismissible).map((row) => row.id)])];
    setSeen(next);
    localStorage.setItem(SEEN_KEY, JSON.stringify(next));
  };

  const openItem = (item) => {
    if (item.href) {
      setBoxOpen(false);
      router.push(item.href);
      return;
    }
    setActiveItem(item);
  };

  const panel = boxOpen && mounted && (
    <>
      <button
        type="button"
        className={`${styles.dropdown_overlay} ${sheet ? styles.overlay_on : ""}`}
        aria-label="بستن اعلان‌ها"
        onClick={() => setBoxOpen(false)}
      />
      <section
        ref={panelRef}
        className={`${styles.notifications_box} ${sheet ? styles.notif_sheet : ""}`}
        style={sheet ? undefined : panelStyle || undefined}
        dir="rtl"
      >
        <header className={styles.notif_head}>
          <p>
            <strong>اعلان‌ها</strong>
            <span>
              {unread > 0
                ? `${faNum(unread)} مورد نیازمند بررسی`
                : "همه‌چیز به‌روز است"}
            </span>
          </p>
          <div className={styles.notif_head_actions}>
            {visibleItems.some((row) => row.dismissible) && (
              <button type="button" className={styles.mark_all} onClick={markAllSeen}>
                خواندم
              </button>
            )}
            <button
              type="button"
              className={styles.close_box}
              aria-label="بستن"
              onClick={() => setBoxOpen(false)}
            >
              <IoClose />
            </button>
          </div>
        </header>
        {visibleItems.length === 0 ? (
          <div className={styles.notif_empty}>
            <IoIosNotifications />
            <p>اعلان جدیدی نیست</p>
            <small>وقتی سفارش، تیکت یا کامنت جدیدی بیاید اینجا دیده می‌شود.</small>
          </div>
        ) : (
          <div className={styles.notif_list}>
            {visibleItems.map((item) => {
              const Icon = TYPE_ICON[item.type] || IoIosNotifications;
              return (
                <article
                  key={item.id}
                  className={`${styles.notif_item} ${styles[`tone_${item.type}`] || ""}`}
                >
                  <button
                    type="button"
                    className={styles.notif_body}
                    onClick={() => openItem(item)}
                  >
                    <span className={styles.notif_icon} aria-hidden="true">
                      <Icon />
                    </span>
                    <span className={styles.notif_copy}>
                      <b>{item.title}</b>
                      <small>{item.text}</small>
                      <em>{formatWhen(item.at)}</em>
                    </span>
                  </button>
                  {item.dismissible && (
                    <button
                      type="button"
                      className={styles.dismiss}
                      onClick={() => markSeen(item.id)}
                    >
                      دیدم
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );

  return (
    <>
      <div className={styles.topbar}>
        <div className={styles.top_start}>
          {onOpenMenu ? <PanelMenuButton onClick={onOpenMenu} /> : null}
          <div className={styles.profile}>
            <div>
              <p>{name}</p>
              <span>{roleLabel(user?.role)}</span>
            </div>
            <img
              src={avatar}
              alt={name}
              onError={(event) => {
                event.currentTarget.src = "/images/Profile-2.png";
              }}
            />
          </div>
        </div>
        <div className={styles.search_slot}>
          <PanelSearch variant="admin" role={user?.role} />
        </div>
        <div className={styles.aside}>
          <button
            ref={bellRef}
            type="button"
            className={styles.notification}
            onClick={() => setBoxOpen((open) => !open)}
            aria-label="اعلان‌ ها"
            aria-expanded={boxOpen}
          >
            <IoIosNotifications />
            {unread > 0 && <span>{faNum(unread > 99 ? 99 : unread)}</span>}
          </button>
        </div>
      </div>

      {mounted && panel ? createPortal(panel, document.body) : null}

      {activeItem && (
        <>
          <div className={styles.notifications_overlay} onClick={() => setActiveItem(null)} />
          <div className={styles.modal} role="dialog" aria-modal="true">
            <h3>{activeItem.title}</h3>
            <p>{activeItem.text}</p>
            {activeItem.meta && <p className={styles.modal_meta}>{activeItem.meta}</p>}
            {activeItem.body && <p className={styles.modal_text}>{activeItem.body}</p>}
            <button
              type="button"
              onClick={() => {
                markSeen(activeItem.id);
                setActiveItem(null);
              }}
            >
              بستن
            </button>
          </div>
        </>
      )}
    </>
  );
};

export default Topbar;
