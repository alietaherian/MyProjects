import AdminPanelLayout from "@/components/layout/AdminPanelLayout";
import styles from "@/styles/p-admin/index.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import Box from "@/components/ui/infoBox/InfoBox";
import SaleChart from "@/components/panel/admin/index/SaleChart";
import GrowthChart from "@/components/panel/admin/index/GrowthChart";
import OrdersBarChart from "@/components/panel/admin/index/OrdersBarChart";
import { getAdminDashboard } from "@/lib/server/adminDashboard";
import { faNum } from "@/lib/format/faNumber";
import { formatJalaliDateTime, getOrderStatus } from "@/lib/catalog/orderInvoice";
import Link from "next/link";

export const dynamic = "force-dynamic";

const AdminHomePage = async () => {
  const data = await getAdminDashboard();
  const { kpis } = data;

  return (
    <AdminPanelLayout>
      <main className={styles.page}>
        <section className={styles.dashboard_contents}>
          <Box title="درآمد کل (تومان)" value={kpis.revenue} href="/p-admin/orders" />
          <Box title="سفارش‌ های پرداخت‌شده" value={kpis.orders} href="/p-admin/orders" />
          <Box title="کاربران" value={kpis.users} href="/p-admin/users" />
          <Box title="محصولات" value={kpis.products} href="/p-admin/products" />
          <Box title="سفارش‌ های جدید" value={kpis.requested} href="/p-admin/orders" />
          <Box title="کامنت در انتظار تأیید" value={kpis.pendingComments} href="/p-admin/comments" />
          <Box title="تیکت بدون پاسخ" value={kpis.openTickets} href="/p-admin/tickets" />
          <Box title="موجودی کم" value={kpis.lowStock} href="/p-admin/products" />
        </section>

        <div className={styles.dashboard_charts}>
          <section className={styles.chart_card}>
            <h2>فروش ۷ روز اخیر</h2>
            <p className={styles.hint}>مجموع مبلغ سفارش‌های پرداخت‌شده در هر روز</p>
            <div className={styles.chart_canvas}>
              <SaleChart data={data.salesWeek} />
            </div>
          </section>
          <section className={styles.chart_card}>
            <h2>رشد فروش ماهانه</h2>
            <p className={styles.hint}>خط زرشکی امسال، قهوه‌ای سال گذشته</p>
            <div className={styles.chart_canvas}>
              <GrowthChart data={data.growthMonths} />
            </div>
          </section>
          <section className={`${styles.chart_card} ${styles.chart_wide}`}>
            <h2>سفارش‌ها بر اساس وضعیت</h2>
            <p className={styles.hint}>توزیع سفارش‌های پرداخت‌شده در مراحل ارسال</p>
            <div className={styles.chart_canvas}>
              <OrdersBarChart data={data.statusBars} />
            </div>
          </section>
        </div>

        <div className={styles.panels}>
          <section className={styles.panel}>
            <h2>آخرین سفارش‌ ها</h2>
            {data.recentOrders.length === 0 ? (
              <p className={styles.empty}>هنوز سفارش پرداخت‌شده‌ای نیست</p>
            ) : (
              <div className={`${mobile.stack} ${mobile.flush}`}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>کد</th>
                    <th>مشتری</th>
                    <th>مبلغ</th>
                    <th>وضعیت</th>
                    <th>زمان</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td data-label="کد">
                        <Link href="/p-admin/orders">{order.code || "—"}</Link>
                      </td>
                      <td data-label="مشتری">{order.name}</td>
                      <td data-label="مبلغ">{faNum(order.amount)} تومان</td>
                      <td data-label="وضعیت">{getOrderStatus(order.status).label}</td>
                      <td className={styles.muted} data-label="زمان">{formatJalaliDateTime(order.paidAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </section>

          <div className={styles.side_stack}>
            <section className={styles.panel}>
              <h2>پرفروش‌ترین محصولات</h2>
              {data.topProducts.length === 0 ? (
                <p className={styles.empty}>هنوز فروشی ثبت نشده</p>
              ) : (
                <div className={styles.list}>
                  {data.topProducts.map((product) => (
                    <Link href="/p-admin/products" key={product.name}>
                      <strong>{product.name}</strong>
                      <span>
                        {faNum(product.count)} فروش · {faNum(product.revenue)} تومان
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
            <section className={styles.panel}>
              <h2>هشدار موجودی</h2>
              {data.lowStockItems.length === 0 ? (
                <p className={styles.empty}>موجودی محصولات در وضعیت مناسب است</p>
              ) : (
                <div className={styles.list}>
                  {data.lowStockItems.map((product) => (
                    <Link href="/p-admin/products" key={product.name}>
                      <strong>{product.name}</strong>
                      <span>
                        {product.stock === 0 ? "ناموجود" : `${faNum(product.stock)} عدد`}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </AdminPanelLayout>
  );
};

export default AdminHomePage;
