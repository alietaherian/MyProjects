import Link from "next/link";
import styles from "./breadcrumb.module.css";

const Breadcrumb = ({ route, title, items }) => {
  const heading = title || route || "";
  const crumbs = items?.length
    ? items
    : [
        { href: "/", label: "خانه" },
        { label: heading },
      ];

  return (
    <div className={styles.breadcrumb}>
      <div className={styles.inner}>
        <p className={styles.title}>{heading}</p>
        <nav className={styles.trail} aria-label="مسیر صفحه">
          {crumbs.map((item, index) => {
            const last = index === crumbs.length - 1;
            return (
              <span key={`${item.label}-${index}`} className={styles.crumb}>
                {index > 0 && <span className={styles.sep}>/</span>}
                {item.href && !last ? (
                  <Link href={item.href}>{item.label}</Link>
                ) : (
                  <span className={styles.current}>{item.label}</span>
                )}
              </span>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Breadcrumb;
