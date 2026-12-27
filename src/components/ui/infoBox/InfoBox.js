import React from "react";
import Link from "next/link";
import styles from "./infoBox.module.css";
import { IoStatsChart } from "react-icons/io5";
import { faNum } from "@/lib/format/faNumber";

const Box = ({ title, value, href }) => {
  const inner = (
    <>
      <div className={styles.top}>
        <p>{title}</p>
        <span className={styles.icon} aria-hidden>
          <IoStatsChart />
        </span>
      </div>
      <strong className={styles.value}>{faNum(value)}</strong>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles.box}>
        {inner}
      </Link>
    );
  }

  return <div className={styles.box}>{inner}</div>;
};

export default Box;
