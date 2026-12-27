import { IoShieldCheckmark, IoLeaf } from "react-icons/io5";
import { FaTruck, FaHeadset } from "react-icons/fa";
import { faNum } from "@/lib/format/faNumber";
import { SHIPPING_TOMAN } from "@/lib/catalog/orderInvoice";
import styles from "./extraBlocks.module.css";

const ITEMS = [
  {
    icon: IoShieldCheckmark,
    title: "ضمانت اصالت",
    text: "دانه‌ها مستقیم از رست تازه فروشگاه است؛ اگر با مشخصات محصول هم‌خوان نبود، پیگیری می‌کنیم.",
  },
  {
    icon: FaTruck,
    title: "ارسال سریع",
    text: `پیک موتوری با هزینه ${faNum(SHIPPING_TOMAN)} تومان؛ بعد از تایید سفارش بسته‌بندی و ارسال می‌شود.`,
  },
  {
    icon: IoLeaf,
    title: "تازگی برشته‌کاری",
    text: "قهوه برای حفظ عطر، در بسته‌بندی مناسب و نزدیک به زمان سفارش آماده می‌شود.",
  },
  {
    icon: FaHeadset,
    title: "پشتیبانی واقعی",
    text: "از پنل کاربری تیکت بزنید یا با پشتیبانی تماس بگیرید؛ وضعیت سفارش را همان‌جا می‌بینید.",
  },
];

const BuyAssurance = () => (
  <div className={styles.grid4}>
    {ITEMS.map((item) => (
      <article key={item.title} className={styles.card}>
        <span className={styles.icon}>
          <item.icon />
        </span>
        <h3>{item.title}</h3>
        <p>{item.text}</p>
      </article>
    ))}
  </div>
);

export default BuyAssurance;
