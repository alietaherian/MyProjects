import Layout from "@/components/layout/UserPanelLayout";
import styles from "@/styles/p-user/index.module.css";
import Box from "@/components/ui/infoBox/InfoBox";
import Tickets from "@/components/panel/user/index/Tickets";
import Orders from "@/components/panel/user/index/Orders";
import { requireUser } from "@/lib/auth/requireUser";
import { getUserDashboard } from "@/lib/server/userDashboard";
import { faNum } from "@/lib/format/faNumber";
import Link from "next/link";

export const dynamic = "force-dynamic";

const UserHomePage = async () => {
  const user = await requireUser("/p-user");
  const data = await getUserDashboard(user);
  const { kpis } = data;

  return (
    <Layout>
      <main className={styles.page}>
        <section className={styles.boxes}>
          <Box title="سفارش در جریان" value={kpis.inProgress} href="/p-user/orders" />
          <Box title="پرداخت‌شده" value={kpis.orders} href="/p-user/orders" />
          <Box title="علاقه‌مندی‌ها" value={kpis.wishlist} href="/p-user/wishlist" />
          <Box title="مجموع تیکت‌ها" value={kpis.tickets} href="/p-user/tickets" />
          <Box title="تیکت بدون پاسخ" value={kpis.openTickets} href="/p-user/tickets" />
        </section>

        <section className={styles.contents}>
          <Tickets tickets={data.tickets} />
          <Orders orders={data.orders} />
        </section>

        <div className={styles.panels}>
          <section className={styles.panel}>
            <div className={styles.panel_head}>
              <h2>آخرین کامنت‌ها</h2>
              <Link href="/p-user/comments">همه کامنت‌ها</Link>
            </div>
            {data.comments.length === 0 ? (
              <p className={styles.empty}>هنوز کامنتی ثبت نکرده‌اید</p>
            ) : (
              <div className={styles.list}>
                {data.comments.map((comment) => (
                  <Link href="/p-user/comments" key={comment.id}>
                    <strong>{comment.product}</strong>
                    <span className={comment.isAccept ? styles.ok : styles.wait}>
                      {comment.isAccept ? "تأیید شده" : "در انتظار تأیید"}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
          <section className={styles.panel}>
            <div className={styles.panel_head}>
              <h2>علاقه‌مندی‌ها</h2>
              <Link href="/p-user/wishlist">همه علاقه‌مندی‌ها</Link>
            </div>
            {data.wishes.length === 0 ? (
              <p className={styles.empty}>هنوز محصولی ذخیره نشده</p>
            ) : (
              <div className={styles.list}>
                {data.wishes.map((item) => (
                  <Link href={`/product/${item.productId}`} key={item.id}>
                    <strong>{item.name}</strong>
                    <span>{faNum(item.price)} تومان</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </Layout>
  );
};

export default UserHomePage;
