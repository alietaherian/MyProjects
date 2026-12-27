import React from "react";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { faNum } from "@/lib/format/faNumber";

function Table({ discounts, title }) {
  return (
    <div>
      {title ? (
        <h1 className={`${styles.title} ${mobile.heading}`}>
          <span>{title}</span>
        </h1>
      ) : null}
      <div className={mobile.stack}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>شناسه</th>
              <th>کد</th>
              <th>درصد</th>
              <th>حداکثر استفاده</th>
              <th>دفعات استفاده شده</th>
              <th>حذف</th>
            </tr>
          </thead>
          <tbody>
            {discounts.map((discount, index) => {
              const exhausted = discount.uses === discount.maxUse;
              return (
              <tr key={discount._id} data-tone={exhausted ? "bad" : "ok"}>
                <td
                  data-label="شناسه"
                  className={`${exhausted ? styles.red : styles.green} ${mobile.toneId}`}
                >
                  <span className={mobile.toneValue}>
                    <span className={mobile.toneIndex}>{faNum(index + 1)}</span>
                    <span className={`${mobile.toneChip} ${exhausted ? mobile.toneBad : mobile.toneOk}`}>
                      {exhausted ? "تکمیل شده" : "فعال"}
                    </span>
                  </span>
                </td>
                <td data-label="کد">{discount.code}</td>
                <td data-label="درصد">{faNum(discount.percent)}</td>
                <td data-label="حداکثر">{faNum(discount.maxUse)}</td>
                <td data-label="استفاده">{faNum(discount.uses)}</td>
                <td data-label="حذف">
                  <button type="button" className={styles.delete_btn}>
                    حذف
                  </button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;
