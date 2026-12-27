import { FaTint, FaFire, FaClock, FaMugHot } from "react-icons/fa";
import styles from "./extraBlocks.module.css";

const STEPS = [
  {
    icon: FaMugHot,
    title: "ابزار",
    text: "فرنچ‌پرس، وی ۶۰ یا اسپرسو؛ هر کدام که در خانه دارید برای این دانه مناسب است.",
  },
  {
    icon: FaTint,
    title: "نسبت آب",
    text: "برای هر ۱۵ گرم قهوه حدود ۲۵۰ میلی‌لیتر آب تازه و فیلترشده استفاده کنید.",
  },
  {
    icon: FaFire,
    title: "دمای دم",
    text: "آب را تا حدود ۹۲ تا ۹۶ درجه سانتی‌گراد گرم کنید؛ جوش کامل عطر را می‌سوزاند.",
  },
  {
    icon: FaClock,
    title: "زمان عصاره",
    text: "در فرنچ‌پرس حدود ۴ دقیقه و در اسپرسو ۲۵ تا ۳۰ ثانیه زمان خوبی است.",
  },
];

const BrewGuide = () => (
  <div className={styles.grid4}>
    {STEPS.map((step) => (
      <article key={step.title} className={styles.card}>
        <span className={styles.icon}>
          <step.icon />
        </span>
        <h3>{step.title}</h3>
        <p>{step.text}</p>
      </article>
    ))}
  </div>
);

export default BrewGuide;
