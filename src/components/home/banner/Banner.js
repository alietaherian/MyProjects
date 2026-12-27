"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import BannerHero from "./BannerHero";

const BannerSwiper = dynamic(() => import("./BannerSwiper"), {
  ssr: false,
  loading: () => <BannerHero />,
});

export default function Banner() {
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    const enable = () => setEnhanced(true);
    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(enable, { timeout: 1200 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timeoutId = window.setTimeout(enable, 1);
    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!enhanced) return <BannerHero />;
  return <BannerSwiper />;
}
