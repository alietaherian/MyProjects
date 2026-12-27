import {
  TbShieldCheck,
  TbTruck,
  TbFlame,
  TbHeadset,
} from "react-icons/tb";
import styles from "./promises.module.css";

const ITEMS = [
  {
    icon: TbShieldCheck,
    title: "اصالت دانه‌ها",
    text: "قهوه‌های تخصصی با مشخصات مبدأ، رست و تاریخ تازگی.",
  },
  {
    icon: TbTruck,
    title: "ارسال سریع",
    text: "بسته‌بندی محافظ عطر و ارسال به سراسر کشور.",
  },
  {
    icon: TbFlame,
    title: "رست تازه",
    text: "دانه‌ها به‌صورت تازه رست می‌شوند تا عطر قهوه حفظ شود.",
  },
  {
    icon: TbHeadset,
    title: "راهنمای انتخاب",
    text: "اگر بین چند گزینه مردد هستید، از پشتیبانی کمک بگیرید.",
  },
];

const Promises = () => {
  return (
    <section className={styles.wrap}>
      <div className={styles.box}>
        {ITEMS.map((item) => (
          <article key={item.title} className={styles.item}>
            <span className={styles.icon}>
              <item.icon />
            </span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Promises;
