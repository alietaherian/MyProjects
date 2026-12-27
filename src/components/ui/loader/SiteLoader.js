"use client";
import styles from "./loader.module.css";

const SiteLoader = ({ compact = false }) => {
  return (
    <div
      className={`${styles.wrap} ${compact ? styles.compact : ""}`}
      aria-hidden="true"
    >
      <span className={styles.spinner} />
    </div>
  );
};

export default SiteLoader;
