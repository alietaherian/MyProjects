import React from "react";
import styles from "./breadcrumb.module.css";

const Breadcrumb = ({ title }) => {
  return (
    <nav className={styles.breadcrumb}>
      <a href="/">خانه</a>
      <span>/</span>
      <a href="/category">فروشگاه</a>
      <span>/</span>
      <p>{title}</p>
    </nav>
  );
};

export default Breadcrumb;