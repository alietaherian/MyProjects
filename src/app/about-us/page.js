import Link from "next/link";
import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import { faNum } from "@/lib/format/faNumber";
import styles from "@/styles/aboutUs.module.css";

export const metadata = {
  title: "درباره ما | گت کافی",
  description: "داستان گت کافی؛ رست تازه، اصالت دانه و ارسال به سراسر کشور",
};

export const revalidate = 120;

const STATS = [
  { value: 4, label: "نسل تجربه" },
  { value: 12, label: "نوع دانه و ترکیب" },
  { value: 30, label: "شهر تحت پوشش ارسال" },
];

const VALUES = [
  {
    title: "اصالت دانه‌ها",
    text: "مبدأ، ارتفاع کشت و مشخصات رست روی هر محصول ثبت می‌شود تا انتخاب دقیق‌تری داشته باشید.",
  },
  {
    title: "رست تازه",
    text: "دانه‌ها به‌صورت تازه رست می‌شوند تا عطر قهوه تا رسیدن به فنجان شما حفظ شود.",
  },
  {
    title: "ارسال سریع",
    text: "بسته‌بندی محافظ عطر و ارسال منظم به سراسر کشور، از فروشگاه تا در خانه.",
  },
];

const AboutPage = async () => {
  return (
    <>
      <Navbar variant="shop" />
      <Breadcrumb route="درباره ما" />
      <div className={styles.page}>
        <header className={styles.intro}>
          <p>گت کافی</p>
          <h1>فنجان داغ، از رست تا خانه</h1>
          <span>
            فروشگاه اینترنتی گت کافی زیرمجموعه شرکت فنجان داغ خوارزمی است؛ تمرکز
            ما روی دانه تخصصی، رست تازه و خریدی ساده است.
          </span>
        </header>

        <section className={styles.story}>
          <div>
            <h2>داستان ما</h2>
            <p>
              مسیری که از واردات و انتخاب مواد اولیه شروع شد، امروز به تولید و
              عرضه صنعتی قهوه با استاندارد بهداشتی رسیده است. هدف‌مان این است که
              همان دقت کارگاه را در بسته‌بندی فروشگاهی حفظ کنیم.
            </p>
            <p>
              دانش رست و دم‌آوری را از تجربه بازار ایران و دوره‌های تخصصی قهوه
              گرفته‌ایم تا هر بسته، مبدأ و تازگی مشخصی داشته باشد؛ نه فقط یک نام
              تجاری روی قفسه.
            </p>
          </div>
          <img src="/images/Home32.jpg" alt="رست قهوه گت کافی" />
        </section>

        <section className={styles.stats}>
          {STATS.map((item) => (
            <article key={item.label}>
              <strong>{faNum(item.value)}</strong>
              <span>{item.label}</span>
            </article>
          ))}
        </section>

        <section className={styles.values}>
          {VALUES.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </section>

        <section className={styles.cta}>
          <div>
            <h2>از فروشگاه شروع کنید</h2>
            <p>اگر بین چند دانه مردد هستید، از پشتیبانی کمک بگیرید.</p>
          </div>
          <div className={styles.cta_links}>
            <Link href="/category">مشاهده فروشگاه</Link>
            <Link href="/contact-us" className={styles.ghost}>
              تماس با ما
            </Link>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
};

export default AboutPage;
