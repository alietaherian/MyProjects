"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  TbHome,
  TbBuildingStore,
  TbShoppingBag,
  TbHeart,
  TbDots,
  TbUserCircle,
  TbHeadset,
  TbMessageCircle,
  TbUserEdit,
  TbLogout,
  TbNews,
  TbPhone,
  TbInfoCircle,
  TbFileText,
  TbX,
  TbLogin,
  TbUserPlus,
  TbLayoutGrid,
  TbArrowLeft,
  TbSettings,
  TbArrowsExchange,
} from "react-icons/tb";
import CategoryIcon from "@/components/ui/categoryicon/CategoryIcon";
import { faNum } from "@/lib/format/faNumber";
import styles from "./mobileDock.module.css";

const isActivePath = (pathname, href) => {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
};

const MORE_PATHS = [
  "/blog",
  "/articles",
  "/contact-us",
  "/about-us",
  "/rules",
  "/p-user",
  "/p-admin",
  "/login-register",
  "/forget-password",
  "/compare",
];

const MobileDock = ({ user, cartCount = 0, wishCount = 0, onLogout, categories = [] }) => {
  const pathname = usePathname() || "/";
  const [moreOpen, setMoreOpen] = useState(false);
  const hidden = pathname.startsWith("/p-admin") || pathname.startsWith("/p-user");

  useEffect(() => {
    if (hidden) {
      document.body.classList.remove("has_mobile_dock");
      return undefined;
    }
    document.body.classList.add("has_mobile_dock");
    return () => document.body.classList.remove("has_mobile_dock");
  }, [hidden]);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  if (hidden) return null;

  // ترتیب DOM از راست به چپ روی نوار RTL: خانه → فروشگاه → سبد → علاقه → بیشتر
  const tabs = [
    { id: "home", href: "/", label: "خانه", Icon: TbHome, match: (path) => path === "/" },
    {
      id: "shop",
      href: "/category",
      label: "فروشگاه",
      Icon: TbBuildingStore,
      match: (path) =>
        path.startsWith("/category") || path.startsWith("/product"),
    },
    {
      id: "cart",
      href: "/cart",
      label: "سبد",
      Icon: TbShoppingBag,
      raised: true,
      badge: cartCount,
      match: (path) => path.startsWith("/cart") || path.startsWith("/checkout"),
    },
    { id: "wish", href: "/wishlist", label: "علاقه", Icon: TbHeart, badge: wishCount },
    { id: "more", label: "بیشتر", Icon: TbDots, more: true },
  ];

  const extraLinks = user
    ? [
        ...(user.role === "ADMIN"
          ? [{ href: "/p-admin", label: "ورود به پنل ادمین", Icon: TbSettings, accent: true }]
          : []),
        { href: "/p-user", label: "حساب کاربری", Icon: TbUserCircle },
        { href: "/p-user/orders", label: "سفارش‌های شما", Icon: TbShoppingBag },
        { href: "/p-user/tickets", label: "تیکت‌های پشتیبانی", Icon: TbHeadset },
        { href: "/p-user/comments", label: "کامنت‌ها", Icon: TbMessageCircle },
        { href: "/p-user/wishlist", label: "علاقه‌مندی‌ها", Icon: TbHeart },
        { href: "/p-user/account-details", label: "جزئیات اکانت", Icon: TbUserEdit },
      ]
    : [
        { href: "/login-register", label: "ورود به حساب", Icon: TbLogin },
        { href: "/login-register", label: "ثبت‌نام", Icon: TbUserPlus },
      ];

  const siteLinks = [
    { href: "/compare", label: "مقایسه محصولات", Icon: TbArrowsExchange },
    { href: "/blog", label: "وبلاگ", Icon: TbNews },
    { href: "/contact-us", label: "تماس با ما", Icon: TbPhone },
    { href: "/about-us", label: "درباره ما", Icon: TbInfoCircle },
    { href: "/rules", label: "قوانین", Icon: TbFileText },
  ];

  const moreActive =
    moreOpen || MORE_PATHS.some((path) => isActivePath(pathname, path));

  const renderCategoryLinks = (nodes, level = 0) =>
    nodes.map((node) => (
      <div key={node._id || node.slug}>
        <Link
          href={`/category/${node.slug}`}
          className={`${styles.cat_item} ${level > 0 ? styles.cat_child : styles.cat_parent}`}
          style={{ paddingRight: `${12 + level * 14}px` }}
          onClick={() => setMoreOpen(false)}
        >
          {level > 0 && <span className={styles.cat_dot} />}
          <CategoryIcon icon={node.icon} size={level > 0 ? "0.9rem" : "1.05rem"} />
          {node.title}
        </Link>
        {node.children?.length > 0 && renderCategoryLinks(node.children, level + 1)}
      </div>
    ));

  const tabOrderClass = {
    home: styles.tab_home,
    shop: styles.tab_shop,
    cart: styles.tab_cart,
    wish: styles.tab_wish,
    more: styles.tab_more,
  };

  return (
    <>
      {moreOpen && (
        <button
          type="button"
          className={styles.scrim}
          aria-label="بستن منو"
          onClick={() => setMoreOpen(false)}
        />
      )}

      <div
        className={`${styles.sheet} ${moreOpen ? styles.sheet_open : ""}`}
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-hidden={!moreOpen}
      >
        <div className={styles.sheet_handle} />
        <div className={styles.sheet_head}>
          <div className={styles.sheet_user}>
            <span className={styles.avatar}>
              {user ? user.name?.charAt(0) : <TbUserCircle />}
            </span>
            <div>
              <p className={styles.sheet_hello}>
                {user ? `${user.name} عزیز` : "منوی گت کافی"}
              </p>
              <span className={styles.sheet_sub}>
                {user
                  ? user.role === "ADMIN"
                    ? "مدیر فروشگاه"
                    : "حساب کاربری شما"
                  : "ورود سریع و میانبرها"}
              </span>
            </div>
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={() => setMoreOpen(false)}
            aria-label="بستن"
          >
            <TbX />
          </button>
        </div>

        <p className={styles.sheet_label}>{user ? "حساب کاربری" : "ورود و عضویت"}</p>
        <div className={styles.sheet_grid}>
          {extraLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`${styles.sheet_link} ${
                item.accent ? styles.sheet_link_admin : ""
              } ${isActivePath(pathname, item.href) ? styles.sheet_link_active : ""}`}
              onClick={() => setMoreOpen(false)}
            >
              <item.Icon />
              {item.label}
            </Link>
          ))}
        </div>

        <p className={styles.sheet_label}>دسته‌بندی‌ها</p>
        <div className={styles.cat_list}>
          {categories.length === 0 ? (
            <p className={styles.cat_empty}>دسته‌بندی یافت نشد</p>
          ) : (
            renderCategoryLinks(categories)
          )}
          <Link
            href="/category"
            className={styles.cat_all}
            onClick={() => setMoreOpen(false)}
          >
            <TbLayoutGrid />
            مشاهده همه محصولات
            <TbArrowLeft className={styles.cat_all_arrow} />
          </Link>
        </div>

        <p className={styles.sheet_label}>صفحات فروشگاه</p>
        <div className={styles.sheet_grid}>
          {siteLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.sheet_link} ${
                isActivePath(pathname, item.href) ? styles.sheet_link_active : ""
              }`}
              onClick={() => setMoreOpen(false)}
            >
              <item.Icon />
              {item.label}
            </Link>
          ))}
        </div>

        {user && (
          <button
            type="button"
            className={styles.logout}
            onClick={(event) => {
              setMoreOpen(false);
              onLogout?.(event);
            }}
          >
            <TbLogout />
            خروج از حساب
          </button>
        )}
      </div>

      <nav className={styles.dock} dir="rtl" aria-label="منوی موبایل">
        {tabs.map((tab) => {
          const active = tab.more
            ? moreActive
            : tab.match
              ? tab.match(pathname)
              : isActivePath(pathname, tab.href);
          const tabClass = `${styles.tab} ${tabOrderClass[tab.id] || ""} ${
            tab.raised ? styles.raised : ""
          } ${active ? styles.active : ""}`;

          if (tab.more) {
            return (
              <button
                key={tab.id}
                type="button"
                className={tabClass}
                onClick={() => setMoreOpen((open) => !open)}
                aria-expanded={moreOpen}
                aria-label="منوی بیشتر"
              >
                <span className={styles.icon_wrap}>
                  <tab.Icon />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          }

          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={tabClass}
              aria-current={active ? "page" : undefined}
            >
              <span className={tab.raised ? styles.raised_icon : styles.icon_wrap}>
                <tab.Icon />
                {tab.badge > 0 && (
                  <em className={tab.raised ? styles.badge : styles.mini_badge}>
                    {faNum(tab.badge)}
                  </em>
                )}
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default MobileDock;
