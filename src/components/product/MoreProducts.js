"use client";
import Product from "@/components/ui/product/Product";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import { Navigation } from "swiper/modules";
import { TbMoodEmpty } from "react-icons/tb";
import styles from "./moreProducts.module.css";

const MoreProducts = ({ relatedProducts, hideHeading = false }) => {
  if (!relatedProducts || relatedProducts.length === 0) {
    return (
      <div className={styles.empty}>
        <TbMoodEmpty size={48} className={styles.emptyIcon} />
        <p className={styles.emptyText}>محصول مرتبطی یافت نشد</p>
      </div>
    );
  }

  return (
    <div data-aos="fade-right">
      {!hideHeading && (
        <section className={styles.heading}>
          <h2>محصولات مرتبط</h2>
          <div className={styles.underline}></div>
        </section>
      )}
      <Swiper
        slidesPerView={1}
        spaceBetween={16}
        dir="rtl"
        rewind={true}
        navigation={true}
        modules={[Navigation]}
        className="mySwiper"
        breakpoints={{
          480: { slidesPerView: 1.5, spaceBetween: 20 },
          768: { slidesPerView: 2, spaceBetween: 24 },
          992: { slidesPerView: 3, spaceBetween: 28 },
          1200: { slidesPerView: 4, spaceBetween: 30 },
        }}
      >
        {relatedProducts.map((product) => (
          <SwiperSlide key={product._id}>
            <Product {...product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default MoreProducts;