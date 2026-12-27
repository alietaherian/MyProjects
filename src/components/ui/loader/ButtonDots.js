"use client";
import styles from "./buttonDots.module.css";

const ButtonDots = () => {
  return (
    <div className={styles.dots} data-button-dots role="status" aria-label="در حال انجام">
      <i />
      <i />
      <i />
    </div>
  );
};

export default ButtonDots;
