"use client";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import { SLIDES } from "./bannerSlides";

export default function BannerSwiper() {
  return (
    <Swiper
      rewind
      navigation
      loop
      autoplay={{ delay: 15500 }}
      pagination={{ clickable: true }}
      modules={[Navigation, Autoplay, Pagination]}
      className="mySwiper home-slider"
    >
      {SLIDES.map((slide, index) => (
        <SwiperSlide key={slide.src}>
          <Image
            src={slide.src}
            alt={slide.alt}
            width={1920}
            height={700}
            priority={index === 0}
            sizes="100vw"
            style={{ width: "100%", height: "auto" }}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
