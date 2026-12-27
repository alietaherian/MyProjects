"use client";
import { useState } from "react";
import StatusTimeline from "@/components/ui/order/StatusTimeline";
import { faNum, formatPhone } from "@/lib/format/faNumber";
import { formatJalaliDateTime, getOrderStatus, PAYMENT_STATUSES } from "@/lib/catalog/orderInvoice";
import { notify, confirmDialog } from "@/lib/client/notify";
import styles from "./orders.module.css";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import { TbSearch } from "react-icons/tb";

const fallbackImg =
  "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png";

const OrderCard = ({ order, onDelete }) => {
  const paid = order.status === "paid";
  const stage = getOrderStatus(order.orderStatus);
  const paymentLabel = PAYMENT_STATUSES[order.status] || order.status;

  return (
    <article className={styles.card}>
      <div className={styles.chips}>
        {paid ? (
          <>
            <span className={`${styles.stage} ${styles[`stage_${stage.tone}`]}`}>
              {stage.label}
            </span>
            <span className={styles.paid_ok}>پرداخت شد</span>
          </>
        ) : (
          <span className={styles.pay_state}>{paymentLabel}</span>
        )}
      </div>

      <div className={styles.head}>
        <div>
          <p className={styles.code}>{order.orderCode || "بدون کد پیگیری"}</p>
          <p className={styles.meta}>{formatJalaliDateTime(order.paidAt || order.createdAt)}</p>
          {order.customer?.name ? (
            <p className={styles.meta}>
              {[
                order.customer.name,
                order.customer.phone ? formatPhone(order.customer.phone) : "",
                order.customer.city,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          ) : null}
        </div>
        <div className={styles.amount_col}>
          <div className={styles.amount}>{faNum(order.paidToman)} تومان</div>
          {onDelete && (
            <button type="button" className={styles.delete_btn} onClick={() => onDelete(order)}>
              حذف سفارش
            </button>
          )}
        </div>
      </div>

      {(order.items || []).length > 0 && (
        <div className={styles.items}>
          {(order.items || []).map((item, index) => (
            <span key={`${item.productId}-${index}`} className={styles.item}>
              <img
                src={item.img || fallbackImg}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.src = fallbackImg;
                }}
              />
              {item.name} × {faNum(item.count)}
            </span>
          ))}
        </div>
      )}

      {paid && <StatusTimeline current={order.orderStatus} />}
    </article>
  );
};

const UserOrdersClient = ({ initialOrders, initialIncomplete }) => {
  const [orders, setOrders] = useState(initialOrders || []);
  const [incomplete, setIncomplete] = useState(initialIncomplete || []);
  const [query, setQuery] = useState("");
  const [tracked, setTracked] = useState(null);
  const [loading, setLoading] = useState(false);

  const removeIncomplete = async (order) => {
    const ok = await confirmDialog({
      title: "حذف سفارش ناتمام",
      text: "این سفارش پرداخت نشده حذف شود؟",
      confirmText: "بله",
      cancelText: "خیر",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/orders?id=${order.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify.error(data.message || "حذف انجام نشد");
        return;
      }
      setIncomplete((prev) => prev.filter((item) => item.id !== order.id));
      notify.success("سفارش ناتمام حذف شد");
    } catch {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  const track = async () => {
    if (!query.trim()) {
      notify.warning("کد پیگیری را وارد کنید");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/track?code=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setTracked(null);
        notify.error(data.message || "سفارشی با این کد پیدا نشد");
        return;
      }
      setTracked(data.order);
      setOrders((prev) => {
        if (prev.some((item) => item.id === data.order.id)) return prev;
        return [data.order, ...prev];
      });
      notify.success("سفارش پیدا شد");
    } catch {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const visiblePaid = orders.filter((order) => !tracked || order.id !== tracked.id);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        <span>سفارش‌ها و پیگیری</span>
      </h1>
      <form
        className={styles.track_wrap}
        onSubmit={(event) => {
          event.preventDefault();
          track();
        }}
      >
        <label className={styles.track_label} htmlFor="order-track-code">
          پیگیری سفارش
        </label>
        <div className={styles.track}>
          <span className={styles.track_icon} aria-hidden="true">
            <TbSearch />
          </span>
          <input
            id="order-track-code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="کد پیگیری فاکتور"
            autoComplete="off"
            inputMode="text"
          />
          <button type="submit" disabled={loading} aria-busy={loading}>
            {loading ? <ButtonDots /> : "پیگیری"}
          </button>
        </div>
        <p className={styles.track_hint}>کد روی فاکتور یا پیامک سفارش را وارد کنید</p>
      </form>

      {incomplete.length > 0 && (
        <section className={styles.section}>
          <h2>سفارش‌های ناتمام</h2>
          <div className={styles.list}>
            {incomplete.map((order) => (
              <OrderCard
                key={order.id || order.authority}
                order={order}
                onDelete={removeIncomplete}
              />
            ))}
          </div>
        </section>
      )}

      {tracked && (
        <section className={styles.section}>
          <h2>نتیجه پیگیری</h2>
          <OrderCard order={tracked} />
        </section>
      )}

      {orders.length === 0 && incomplete.length === 0 ? (
        <p className={styles.empty}>هنوز سفارشی ثبت نشده است.</p>
      ) : visiblePaid.length === 0 ? null : (
        <section className={styles.section}>
          <h2>سفارش‌های من</h2>
          <div className={styles.list}>
            {visiblePaid.map((order) => (
              <OrderCard key={order.id || order.authority} order={order} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default UserOrdersClient;
