"use client";

import styles from "./sidebar.module.css";
import { MdLogout } from "react-icons/md";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { notify, confirmDialog } from "@/lib/client/notify";
import { USER_NAV, extraPanelLinks, isPanelActive } from "@/lib/client/panelNav";

const Sidebar = ({ userName = "کاربر", role }) => {
  const path = usePathname();
  const router = useRouter();
  const extras = extraPanelLinks("user", role);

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
      notify.success("با موفقیت خارج شدید");
      router.replace("/");
    } else {
      notify.error("مشکلی در خروج رخ داد");
    }
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebar_header}>
        <p>خوش اومدی {userName} عزیز</p>
      </div>
      <ul className={styles.sidebar_main}>
        {USER_NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.sidebar_link} ${isPanelActive(path, item.href, item.exact) ? styles.sidebar_link_active : ""}`}
          >
            <item.Icon />
            {item.label}
          </Link>
        ))}
        {extras.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.sidebar_link} ${isPanelActive(path, item.href) ? styles.sidebar_link_active : ""}`}
          >
            <item.Icon />
            {item.label}
          </Link>
        ))}
      </ul>
      <div className={styles.logout} onClick={logoutHandler}>
        <MdLogout />
        خروج
      </div>
    </aside>
  );
};

export default Sidebar;
