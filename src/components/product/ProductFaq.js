"use client";
import { useState } from "react";
import { faNum } from "@/lib/format/faNumber";
import { SHIPPING_TOMAN } from "@/lib/catalog/orderInvoice";
import styles from "./extraBlocks.module.css";

const ITEMS = [
  {
    q: "ارسال چقدر طول می‌کشد؟",
    a: `پس از پرداخت، سفارش در صف بررسی و آماده‌سازی قرار می‌گیرد. هزینه پیک موتوری ${faNum(
      SHIPPING_TOMAN
    )} تومان است و زمان رسیدن به شهر و ساعت ثبت بستگی دارد.`,
  },
  {
    q: "قهوه تازه‌برشت است؟",
    a: "بله. دانه‌ها برای حفظ عطر در بسته مناسب نگهداری می‌شوند و نزدیک به زمان ارسال آماده می‌گردند.",
  },
  {
    q: "اگر از طعم راضی نبودم چه کار کنم؟",
    a: "از بخش سفارش‌ها در پنل کاربری پیگیری کنید یا تیکت بزنید. مشخصات محصول را با آنچه دریافت کرده‌اید مقایسه می‌کنیم.",
  },
  {
    q: "چطور بهترین دم را بگیرم؟",
    a: "از آب تازه، آسیاب متناسب با روش دم‌آوری و نسبت حدود ۱۵ گرم قهوه به ۲۵۰ میلی‌لیتر آب شروع کنید. جزئیات در بخش راهنمای دم‌آوری همین صفحه آمده است.",
  },
  {
    q: "بدون حساب کاربری هم می‌توانم بخرم؟",
    a: "بله. در سبد خرید می‌توانید به‌صورت مهمان اطلاعات ارسال را وارد کنید. برای پیگیری بعدی، شماره موبایل را درست وارد کنید.",
  },
];

const ProductFaq = () => {
  const [open, setOpen] = useState(0);

  return (
    <div className={styles.faq}>
      {ITEMS.map((item, index) => {
        const isOpen = open === index;
        return (
          <article key={item.q} className={`${styles.faq_item} ${isOpen ? styles.open : ""}`}>
            <button
              type="button"
              className={styles.faq_q}
              onClick={() => setOpen(isOpen ? -1 : index)}
              aria-expanded={isOpen}
            >
              <span>{item.q}</span>
              <em>{isOpen ? "−" : "+"}</em>
            </button>
            {isOpen ? <p className={styles.faq_a}>{item.a}</p> : null}
          </article>
        );
      })}
    </div>
  );
};

export default ProductFaq;
