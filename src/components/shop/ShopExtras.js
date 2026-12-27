"use client";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Autoplay, Navigation } from "swiper/modules";
import ArticlesLoader from "@/components/home/articles/ArticlesLoader";
import { getOffer } from "@/lib/catalog/productOffer";
import { faNum } from "@/lib/format/faNumber";
import styles from "./shop.module.css";
import {
  TbShieldCheck,
  TbTruck,
  TbFlame,
  TbHeadset,
} from "react-icons/tb";

const BENEFITS = [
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

const STEPS = [
  {
    title: "نوشیدنی‌تان را مشخص کنید",
    text: "اسپرسو، فرانسه یا دمی خانگی، نقطه شروع انتخاب دانه است.",
  },
  {
    title: "آسیاب متناسب بخواهید",
    text: "درشت برای فرانسه، متوسط برای دمی و ریز برای اسپرسو.",
  },
  {
    title: "نسبت آب و قهوه",
    text: "برای شروع، حدود ۶۰ گرم قهوه در هر لیتر آب کافی است.",
  },
];

const FAQS = [
  {
    q: "چطور بین چند قهوه یکی را انتخاب کنم؟",
    a: "اگر طعم میوه‌ای می‌خواهید سراغ رست روشن‌تر بروید و اگر طعم شکلاتی و سنگین‌تر می‌پسندید رست تیره‌تر انتخاب کنید. فیلتر «مناسب برای» هم سریع‌تر محدودتان می‌کند.",
  },
  {
    q: "تفاوت قهوه اسپرسو و فرانسه چیست؟",
    a: "اسپرسو معمولاً با آسیاب ریزتر و استخراج فشرده سرو می‌شود. فرانسه با آسیاب درشت‌تر و زمان دم‌آوری طولانی‌تر، بدنه‌ای نرم‌تر دارد.",
  },
  {
    q: "قهوه را چند وقت می‌توان نگه داشت؟",
    a: "بهترین عطر معمولاً تا چند هفته بعد از رست باقی می‌ماند. در ظرف دربسته، دور از نور و رطوبت نگهداری کنید و بعد از باز شدن سریع‌تر مصرف شود.",
  },
  {
    q: "اگر موجودی یک محصول تمام شده باشد چه کار کنم؟",
    a: "فیلتر «فقط کالاهای موجود» را روشن کنید یا از اسلایدر محصولات ویژه، گزینه‌های محبوب جایگزین را ببینید.",
  },
];

const ShopExtras = ({ featuredProducts = [] }) => {
  return (
    <div className={styles.extras}>
      <section className={styles.extras_block}>
        <div className={styles.benefits}>
          {BENEFITS.map((item) => (
            <article key={item.title} className={styles.benefit}>
              <span className={styles.benefit_icon}>
                <item.icon />
              </span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.extras_block}>
        <div className={styles.guide_faq}>
          <div>
            <header className={styles.extras_head}>
              <p>راهنمای خرید</p>
              <h2>سه گام تا انتخاب بهتر</h2>
            </header>
            <div className={styles.steps}>
              {STEPS.map((item, index) => (
                <article key={item.title} className={styles.step}>
                  <span className={styles.step_num}>{faNum(index + 1)}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div>
            <header className={styles.extras_head}>
              <p>سوالات پرتکرار</p>
              <h2>قبل از ثبت سفارش</h2>
            </header>
            <div className={styles.faq}>
              {FAQS.map((item) => (
                <details key={item.q} className={styles.faq_item}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className={`${styles.extras_block} ${styles.featured_block}`}>
          <header className={styles.extras_head}>
            <p>انتخاب سردبیر</p>
            <h2>محصولات ویژه</h2>
            <span>محبوب‌ترین‌ها برای شروع سریع‌تر خرید.</span>
          </header>
          <Swiper
            slidesPerView={1.15}
            spaceBetween={14}
            dir="rtl"
            rewind
            autoplay={{ delay: 2800, disableOnInteraction: false }}
            navigation
            modules={[Navigation, Autoplay]}
            className={styles.featured_slider}
            breakpoints={{
              576: { slidesPerView: 1.45, spaceBetween: 16 },
              768: { slidesPerView: 2.1, spaceBetween: 18 },
              1100: { slidesPerView: 3.15, spaceBetween: 20 },
            }}
          >
            {featuredProducts.map((product) => (
              <SwiperSlide key={product._id}>
                <Link href={`/product/${product._id}`} className={styles.feat_card}>
                  <img
                    src={product.img}
                    alt={product.name}
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png";
                    }}
                  />
                  <span className={styles.feat_badge}>ویژه</span>
                  <div className={styles.feat_meta}>
                    <strong>{product.name}</strong>
                    <em>{faNum(getOffer(product.price, product.discount).final)} تومان</em>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}

      <section className={styles.extras_block}>
        <ArticlesLoader variant="shop" />
      </section>
    </div>
  );
};

export default ShopExtras;
