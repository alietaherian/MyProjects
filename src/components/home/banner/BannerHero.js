import Image from "next/image";
import { SLIDES } from "./bannerSlides";

export default function BannerHero() {
  const slide = SLIDES[0];
  return (
    <div className="home-slider home-slider-static">
      <Image
        src={slide.src}
        alt={slide.alt}
        width={1920}
        height={700}
        priority
        sizes="100vw"
        style={{ width: "100%", height: "auto" }}
      />
    </div>
  );
}
