import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import Stepper from "@/components/ui/stepper/Stepper";
import OrderSuccess from "@/components/checkout/OrderSuccess";
import { getPaidInvoice } from "@/lib/server/orderInvoice.server";
import Link from "next/link";
import styles from "@/styles/orderSuccess.module.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "پرداخت موفق | گت کافی",
};

const SuccessPage = async ({ searchParams }) => {
  const invoice = await getPaidInvoice(searchParams?.authority);

  return (
    <>
      <div className={styles.noPrint}>
        <Navbar />
        <Stepper step="complate" />
      </div>
      {invoice ? (
        <OrderSuccess invoice={invoice} />
      ) : (
        <div className={styles.page}>
          <div className={styles.empty}>
            <h1>فاکتور این سفارش پیدا نشد</h1>
            <p>اگر همین حالا پرداخت کرده‌اید، چند لحظه بعد دوباره این صفحه را باز کنید.</p>
            <Link href="/cart">بازگشت به سبد خرید</Link>
          </div>
        </div>
      )}
      <div className={styles.noPrint}>
        <Footer />
      </div>
    </>
  );
};

export default SuccessPage;
