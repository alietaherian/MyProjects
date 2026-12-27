"use client";
import { useMemo, useState } from "react";
import { ORDER_STATUSES, getOrderStatus } from "@/lib/catalog/orderInvoice";
import { faNum, formatPhone } from "@/lib/format/faNumber";
import { formatJalaliDateTime } from "@/lib/catalog/orderInvoice";
import { notify } from "@/lib/client/notify";
import tableStyles from "@/components/panel/admin/comments/table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import styles from "./orders.module.css";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";
import { TbSearch } from "react-icons/tb";

const OrdersClient = ({ initialOrders, initialStats }) => {
  const [orders, setOrders] = useState(initialOrders || []);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const stats = useMemo(() => {
    const next = { total: orders.length };
    ORDER_STATUSES.forEach((item) => {
      next[item.id] = orders.filter((order) => order.orderStatus === item.id).length;
    });
    return next;
  }, [orders]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((order) =>
      [order.orderCode, order.refID, order.customer?.name, order.customer?.phone]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [orders, query]);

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
        notify.error(data.message || "سفارشی پیدا نشد");
        return;
      }
      notify.success(`سفارش ${data.order.orderCode} پیدا شد`);
      setOrders((prev) => {
        const rest = prev.filter((item) => item.id !== data.order.id);
        return [data.order, ...rest];
      });
    } catch {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (order, orderStatus) => {
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: order.id, orderStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify.error(data.message || "تغییر وضعیت انجام نشد");
        return;
      }
      setOrders((prev) =>
        prev.map((item) => (item.id === order.id ? { ...item, ...data.order } : item))
      );
      notify.success("وضعیت سفارش به‌روز شد");
    } catch {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.stats}>
        <article className={`${styles.stat} ${styles.stat_total}`}>
          <span>کل سفارش‌های پرداخت‌شده</span>
          <strong>{faNum(stats.total ?? initialStats?.total ?? 0)}</strong>
        </article>
        {ORDER_STATUSES.map((item) => (
          <article key={item.id} className={`${styles.stat} ${styles[`stat_${item.id}`]}`}>
            <span>{item.label}</span>
            <strong>{faNum(stats[item.id] || 0)}</strong>
          </article>
        ))}
      </div>

      <form
        className={styles.track_wrap}
        onSubmit={(event) => {
          event.preventDefault();
          track();
        }}
      >
        <label className={styles.track_label} htmlFor="admin-order-track">
          پیگیری سفارش
        </label>
        <div className={styles.track}>
          <span className={styles.track_icon} aria-hidden="true">
            <TbSearch />
          </span>
          <input
            id="admin-order-track"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="کد پیگیری فاکتور یا کد مرجع درگاه"
            autoComplete="off"
            inputMode="text"
          />
          <button type="submit" disabled={loading} aria-busy={loading}>
            {loading ? <ButtonDots /> : "پیگیری"}
          </button>
        </div>
        <p className={styles.track_hint}>کد روی فاکتور یا پیامک سفارش را وارد کنید</p>
      </form>

      {shown.length === 0 ? (
        <p className={`${styles.empty} ${mobile.empty}`}>سفارشی برای نمایش وجود ندارد</p>
      ) : (
        <div>
          <h1 className={`${tableStyles.title} ${mobile.heading}`}>
            <span>سفارش‌ها و رهگیری</span>
          </h1>
          <div className={`${tableStyles.table_container} ${mobile.stack}`}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>کد پیگیری</th>
                  <th>خریدار</th>
                  <th>مبلغ</th>
                  <th>تاریخ</th>
                  <th>وضعیت پردازش</th>
                  <th>تغییر وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((order) => {
                  const meta = getOrderStatus(order.orderStatus);
                  return (
                    <tr key={order.id || order.authority}>
                      <td className={styles.code} data-label="کد پیگیری">{order.orderCode || "—"}</td>
                      <td data-label="خریدار">
                        {order.customer?.name || "مهمان"}
                        {order.customer?.phone ? ` — ${formatPhone(order.customer.phone)}` : ""}
                      </td>
                      <td data-label="مبلغ">{faNum(order.paidToman)} تومان</td>
                      <td data-label="تاریخ">{formatJalaliDateTime(order.paidAt)}</td>
                      <td data-label="وضعیت">
                        <div className={styles.status_cell}>
                          <span className={styles.paid_badge}>پرداخت‌شده</span>
                          <span className={`${styles.badge} ${styles[meta.tone]}`}>
                            {meta.label}
                          </span>
                        </div>
                      </td>
                      <td data-label="تغییر وضعیت">
                        <PanelSelect
                          compact
                          aria-label="تغییر وضعیت سفارش"
                          value={order.orderStatus}
                          onChange={(next) => changeStatus(order, next)}
                          options={ORDER_STATUSES.map((item) => ({
                            value: item.id,
                            label: item.label,
                          }))}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersClient;
