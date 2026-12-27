"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TbX, TbMenu2, TbHome, TbLogout, TbSearch } from "react-icons/tb";
import { ADMIN_NAV, USER_NAV, extraPanelLinks, isPanelActive } from "@/lib/client/panelNav";
import { notify, confirmDialog } from "@/lib/client/notify";
import styles from "./panelMobileMenu.module.css";

export const PanelMenuButton = ({ onClick }) => (
  <button type="button" className={styles.burger} onClick={onClick} aria-label="منوی پنل">
    <TbMenu2 />
  </button>
);

const matchItem = (item, query) => {
  const q = query.trim();
  if (!q) return true;
  const hay = [item.label, item.hint, item.href, ...(item.keywords || [])].join(" ");
  return hay.includes(q);
};

const PanelMobileMenu = ({ variant = "user", user, open, onClose }) => {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [query, setQuery] = useState("");
  const links = variant === "admin" ? ADMIN_NAV : USER_NAV;
  const extras = extraPanelLinks(variant, user?.role);
  const name = user?.name || (variant === "admin" ? "ادمین" : "کاربر");
  const role = variant === "admin" ? "مدیر فروشگاه" : "حساب کاربری";
  const avatar = user?.img || "/images/Profile-2.png";

  const visibleLinks = useMemo(() => links.filter((item) => matchItem(item, query)), [links, query]);
  const visibleExtras = useMemo(() => extras.filter((item) => matchItem(item, query)), [extras, query]);

  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    onClose?.();
    setQuery("");
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return undefined;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const logoutHandler = async () => {
    const ok = await confirmDialog({
      title: "خروج از حساب",
      text: "آیا از خروج اطمینان دارید؟",
      confirmText: "بله",
      cancelText: "خیر",
    });
    if (!ok) return;
    const res = await fetch("/api/auth/signout", { method: "POST" });
    if (res.status === 200) {
      onClose?.();
      notify.success("با موفقیت خارج شدید");
      router.replace("/");
    } else {
      notify.error("مشکلی در خروج رخ داد");
    }
  };

  const renderLink = (item) => {
    const active = isPanelActive(pathname, item.href, item.exact);
    const Icon = item.Icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`${styles.link} ${active ? styles.link_active : ""} ${item.accent ? styles.link_accent : ""}`}
        onClick={onClose}
      >
        <span className={styles.icon}>
          <Icon />
        </span>
        <span className={styles.copy}>
          <b>{item.label}</b>
          {item.hint ? <small>{item.hint}</small> : null}
        </span>
      </Link>
    );
  };

  return (
    <div className={`${styles.root} ${open ? styles.open : ""}`} aria-hidden={!open}>
      <button type="button" className={styles.scrim} aria-label="بستن منو" onClick={onClose} />
      <aside className={styles.sheet} dir="rtl" role="dialog" aria-modal="true">
        <div className={styles.handle} />
        <header className={styles.head}>
          <div className={styles.user}>
            <img
              src={avatar}
              alt=""
              onError={(event) => {
                event.currentTarget.src = "/images/Profile-2.png";
              }}
            />
            <div>
              <p>{name} عزیز</p>
              <span>{role}</span>
            </div>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="بستن">
            <TbX />
          </button>
        </header>

        <Link href="/" className={styles.shop} onClick={onClose}>
          <TbHome />
          بازگشت به فروشگاه
        </Link>

        <div className={styles.filter}>
          <TbSearch />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو در بخش‌های پنل..."
            autoComplete="off"
          />
        </div>

        <div className={styles.scroll}>
          <p className={styles.label}>{variant === "admin" ? "مدیریت فروشگاه" : "حساب من"}</p>
          <nav className={styles.list}>
            {visibleLinks.length ? visibleLinks.map(renderLink) : <p className={styles.empty}>بخشی پیدا نشد</p>}
          </nav>
          {visibleExtras.length > 0 && (
            <>
              <p className={styles.label}>میانبرها</p>
              <nav className={styles.list}>{visibleExtras.map(renderLink)}</nav>
            </>
          )}
        </div>

        <button type="button" className={styles.logout} onClick={logoutHandler}>
          <TbLogout />
          خروج از حساب
        </button>
      </aside>
    </div>
  );
};

export default PanelMobileMenu;
