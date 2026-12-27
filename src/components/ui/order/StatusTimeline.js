import { ORDER_STATUSES } from "@/lib/catalog/orderInvoice";
import styles from "./statusTimeline.module.css";

const StatusTimeline = ({ current = "requested", compact = false }) => {
  const currentIndex = Math.max(
    0,
    ORDER_STATUSES.findIndex((item) => item.id === current)
  );

  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ""}`}>
      <p className={styles.caption}>مسیر سفارش</p>
      <ol className={styles.list}>
        {ORDER_STATUSES.map((item, index) => {
          const state =
            index < currentIndex ? "done" : index === currentIndex ? "active" : "todo";
          return (
            <li key={item.id} className={`${styles.step} ${styles[state]} ${styles[item.tone]}`}>
              <span className={styles.dot} />
              <em>{item.label}</em>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default StatusTimeline;
