import Link from "next/link";
import styles from "./order.module.css";
import { faNum } from "@/lib/format/faNumber";
import { formatJalaliDateTime, getOrderStatus } from "@/lib/catalog/orderInvoice";

const fallbackImg =
  "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png";

const Order = ({ order }) => {
  const first = order?.items?.[0];
  const status = getOrderStatus(order?.orderStatus);

  return (
    <Link href="/p-user/orders" className={styles.card}>
      <div>
        <div>
          <p>{first?.name || order?.orderCode || "سفارش"}</p>
          <img src={first?.img || fallbackImg} alt="" />
        </div>
        <p>{status.label}</p>
      </div>
      <div>
        <p>{formatJalaliDateTime(order?.paidAt)}</p>
        <p className={styles.price}>{faNum(order?.paidToman)} تومان</p>
      </div>
    </Link>
  );
};

export default Order;
