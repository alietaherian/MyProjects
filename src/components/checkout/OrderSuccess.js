"use client";
import Link from "next/link";
import { IoCheckmarkCircle } from "react-icons/io5";
import { TbCopy, TbPrinter, TbShoppingBag } from "react-icons/tb";
import { faNum, formatPhone, toFaDigits } from "@/lib/format/faNumber";
import { formatJalaliDateTime } from "@/lib/catalog/orderInvoice";
import { notify } from "@/lib/client/notify";
import styles from "@/styles/orderSuccess.module.css";

const fallbackImg =
  "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png";

const OrderSuccess = ({ invoice }) => {
  const copyCode = async () => {
    const code = invoice.orderCode || invoice.refID;
    try {
      await navigator.clipboard.writeText(String(code));
      notify.success("کد پیگیری کپی شد");
    } catch {
      notify.error("کپی انجام نشد");
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.check}>
          <IoCheckmarkCircle />
        </div>
        <h1>پرداخت شما با موفقیت انجام شد</h1>
        <p>سفارش ثبت شد. کد پیگیری را نگه دارید؛ فاکتور را می‌توانید چاپ کنید.</p>
        <div className={styles.track}>
          <span>کد پیگیری سفارش</span>
          <strong>{invoice.orderCode || faNum(invoice.refID)}</strong>
          <button type="button" onClick={copyCode}>
            <TbCopy />
            کپی
          </button>
        </div>
      </header>

      <section className={styles.invoice}>
        <div className={styles.invoice_head}>
          <div className={styles.brand}>
            <img src="/images/logo.png" alt="گت کافی" />
            <div>
              <h2>فاکتور فروش گت کافی</h2>
              <p>فروشگاه اینترنتی قهوه</p>
            </div>
          </div>
          <div className={styles.meta}>
            <div>
              شماره فاکتور: <b>{invoice.orderCode || "—"}</b>
            </div>
            <div>
              تاریخ پرداخت: <b>{formatJalaliDateTime(invoice.paidAt)}</b>
            </div>
            <div>
              کد مرجع درگاه: <b>{invoice.refID ? faNum(invoice.refID) : "—"}</b>
            </div>
            <div>
              وضعیت: <b>پرداخت‌شده</b>
            </div>
          </div>
        </div>

        <div className={styles.parties}>
          <article>
            <h3>فروشنده</h3>
            <p>
              شرکت فنجان داغ خوارزمی
              <br />
              پشتیبانی: ۰۲۱-۸۸۳۰۵۸۲۷
              <br />
              تهران، شهرک صنعتی خوارزمی
            </p>
          </article>
          <article>
            <h3>خریدار</h3>
            <p>
              {invoice.customer?.name || "مهمان"}
              <br />
              {invoice.customer?.phone ? formatPhone(invoice.customer.phone) : "بدون شماره تماس"}
              <br />
              {[invoice.customer?.state, invoice.customer?.city].filter(Boolean).join("، ") ||
                "ارسال با پیک موتوری"}
              {invoice.customer?.address ? (
                <>
                  <br />
                  {invoice.customer.address}
                </>
              ) : null}
              {invoice.customer?.postalCode ? (
                <>
                  <br />
                  کد پستی: {toFaDigits(invoice.customer.postalCode)}
                </>
              ) : null}
            </p>
          </article>
        </div>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>محصول</th>
              <th>تعداد</th>
              <th>قیمت واحد</th>
              <th>جمع</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, index) => (
              <tr key={`${item.productId}-${index}`}>
                <td>
                  <div className={styles.product}>
                    <img
                      src={item.img || fallbackImg}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.src = fallbackImg;
                      }}
                    />
                    {item.name}
                  </div>
                </td>
                <td>{faNum(item.count)}</td>
                <td>{faNum(item.price)} تومان</td>
                <td>{faNum(item.price * item.count)} تومان</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.sums}>
          <div>
            <span>جمع کالاها</span>
            <span>{faNum(invoice.subtotal)} تومان</span>
          </div>
          <div>
            <span>هزینه ارسال</span>
            <span>
              {invoice.shipping ? `${faNum(invoice.shipping)} تومان` : "رایگان"}
            </span>
          </div>
          <div className={styles.grand}>
            <span>مبلغ پرداخت‌شده</span>
            <span>{faNum(invoice.paidToman)} تومان</span>
          </div>
        </div>

        <p className={styles.note}>
          پرداخت از طریق درگاه زرین‌پال انجام شده است. برای پیگیری سفارش، کد
          پیگیری را به پشتیبانی بدهید. زمان آماده‌سازی معمولاً یک تا دو روز کاری
          است.
        </p>
      </section>

      <div className={styles.steps}>
        <article>
          <strong>۱. ثبت سفارش</strong>
          <p>پرداخت تأیید شد و فاکتور صادر گردید.</p>
        </article>
        <article>
          <strong>۲. آماده‌سازی</strong>
          <p>دانه‌ها بسته‌بندی می‌شوند و با شما هماهنگ می‌شود.</p>
        </article>
        <article>
          <strong>۳. ارسال</strong>
          <p>ارسال با پیک موتوری در محدوده تهران انجام می‌شود.</p>
        </article>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => window.print()}>
          <TbPrinter />
          چاپ فاکتور
        </button>
        <Link href="/category" className={styles.ghost}>
          <TbShoppingBag />
          ادامه خرید
        </Link>
        <Link href="/p-user/orders" className={styles.ghost}>
          پیگیری سفارش
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
