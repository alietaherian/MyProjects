"use client";

import { useCallback, useState } from "react";
import AdminSidebar from "@/components/panel/admin/chrome/Sidebar";
import UserSidebar from "@/components/panel/user/chrome/Sidebar";
import AdminTopbar from "@/components/panel/admin/chrome/Topbor";
import UserTopbar from "@/components/panel/user/chrome/Topbar";
import PanelMobileMenu from "@/components/panel/shared/PanelMobileMenu";
import styles from "./panelLayout.module.css";

const PanelChrome = ({ variant = "user", user, children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const isAdmin = variant === "admin";
  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className={styles.layout}>
      <section className={styles.section}>
        {isAdmin ? (
          <AdminSidebar userName={user?.name} />
        ) : (
          <UserSidebar userName={user?.name} role={user?.role} />
        )}
        <div className={styles.contents}>
          {isAdmin ? (
            <AdminTopbar user={user} onOpenMenu={openMenu} />
          ) : (
            <UserTopbar user={user} onOpenMenu={openMenu} />
          )}
          <PanelMobileMenu
            variant={variant}
            user={user}
            open={menuOpen}
            onClose={closeMenu}
          />
          {children}
        </div>
      </section>
    </div>
  );
};

export default PanelChrome;
