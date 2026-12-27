"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import { FreeMode, Navigation, Thumbs } from "swiper/modules";
import { useState } from "react";
import styles from "./details.module.css";

const Gallery = ({ images = [], inStock = true, name = "محصول" }) => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);

  const fallbackImages = [
    "/uploads/placeholder.jpg",
    "https://set-coffee.com/wp-content/uploads/2020/12/Gold-DG-700x700.jpg",
  ];

  const normalizeImagePath = (img) => {
    if (!img) return fallbackImages[0];
    if (img.startsWith("http")) return img;
    if (img.startsWith("/")) return img;
    return `/${img}`;
  };

  const galleryImages =
    images.length > 0 ? images.map(normalizeImagePath) : fallbackImages;

  return (
    <section className={styles.gallery}>
      <div className={styles.gallery_main}>
        <span
          className={`${styles.gallery_badge} ${
            inStock ? "" : styles.gallery_badge_out
          }`}
        >
          {inStock ? "موجود در انبار" : "ناموجود"}
        </span>
        <Swiper
          style={{
            "--swiper-navigation-color": "#711d1c",
            "--swiper-navigation-size": "20px",
            width: "100%",
            height: "100%",
          }}
          spaceBetween={0}
          navigation={galleryImages.length > 1}
          thumbs={{
            swiper:
              thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
          }}
          modules={[FreeMode, Navigation, Thumbs]}
          className={styles.gallery_swiper}
        >
          {galleryImages.map((img, i) => (
            <SwiperSlide key={i}>
              <img
                src={img}
                alt={`${name} - تصویر ${i + 1}`}
                className={styles.gallery_img}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                onError={(e) => {
                  e.currentTarget.src = fallbackImages[0];
                }}
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {galleryImages.length > 1 && (
        <div className={styles.gallery_thumbs_wrap}>
          <Swiper
            onSwiper={setThumbsSwiper}
            spaceBetween={8}
            slidesPerView={4}
            freeMode={true}
            watchSlidesProgress={true}
            modules={[FreeMode, Navigation, Thumbs]}
            className={styles.gallery_thumbs}
            breakpoints={{
              480: { slidesPerView: 4 },
              768: { slidesPerView: 5 },
            }}
          >
            {galleryImages.map((img, i) => (
              <SwiperSlide key={i} className={styles.thumb_slide}>
                <img
                  src={img}
                  alt={`بندانگشتی ${i + 1}`}
                  className={styles.thumb_img}
                  loading="lazy"
                  decoding="async"
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}

      <p className={styles.gallery_note}>از دانه تا فنجان، با دقت انتخاب شده</p>
    </section>
  );
};

export default Gallery;
