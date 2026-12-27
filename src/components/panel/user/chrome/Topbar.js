"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./topbar.module.css";
import { IoIosNotifications } from "react-icons/io";
import { IoClose } from "react-icons/io5";
import { PanelMenuButton } from "@/components/panel/shared/PanelMobileMenu";
import PanelSearch from "@/components/panel/shared/PanelSearch";
import { PANEL_MOBILE_MQ, isPanelMobile } from "@/lib/client/panelMedia";
import Modal from "./Modal";

const Topbar = ({ user, onOpenMenu }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [panelStyle, setPanelStyle] = useState(null);
  const bellRef = useRef(null);
  const panelRef = useRef(null);
  const name = user?.name || "کاربر";
  const avatar = user?.img || "/images/Profile-2.png";

  const placePanel = useCallback(() => {
    if (!bellRef.current) return;
    if (isPanelMobile()) {
      setPanelStyle(null);
      return;
    }
    const rect = bellRef.current.getBoundingClientRect();
    const width = Math.min(360, window.innerWidth - 24);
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
    if (!showNotifications) return undefined;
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
  }, [showNotifications, placePanel]);

  useEffect(() => {
    if (!showNotifications) return undefined;
    const onDoc = (event) => {
      const inBell = bellRef.current?.contains(event.target);
      const inPanel = panelRef.current?.contains(event.target);
      if (!inBell && !inPanel) setShowNotifications(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setShowNotifications(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [showNotifications]);

  const hideModal = () => setShowModal(false);

  const panel = showNotifications && mounted && (
    <>
      <button
        type="button"
        className={`${styles.dropdown_overlay} ${sheet ? styles.overlay_on : ""}`}
        aria-label="بستن اعلان‌ها"
        onClick={() => setShowNotifications(false)}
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
            <span>پیام جدیدی نیست</span>
          </p>
          <button
            type="button"
            className={styles.close_box}
            aria-label="بستن"
            onClick={() => setShowNotifications(false)}
          >
            <IoClose />
          </button>
        </header>
        <div className={styles.notif_list}>
          <button
            type="button"
            className={styles.notif_item}
            onClick={() => {
              setShowNotifications(false);
              setShowModal(true);
            }}
          >
            سلام {name} عزیز، پیام جدیدی در پشتیبانی ندارید.
          </button>
        </div>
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
              <span>حساب کاربری</span>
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
          <PanelSearch variant="user" role={user?.role} />
        </div>
        <div className={styles.aside}>
          <button
            ref={bellRef}
            type="button"
            onClick={() => setShowNotifications((open) => !open)}
            className={styles.notification}
            aria-label="اعلان‌ها"
            aria-expanded={showNotifications}
          >
            <IoIosNotifications />
            <span>0</span>
          </button>
        </div>
      </div>

      {mounted && panel ? createPortal(panel, document.body) : null}

      {showModal && (
        <Modal title="از واحد پشتیبانی" hideModal={hideModal}>
          <p className={styles.modal_text}>پیام جدیدی در پشتیبانی ندارید</p>
        </Modal>
      )}
    </>
  );
};

export default Topbar;
