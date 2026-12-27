"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaRegHeart } from "react-icons/fa";
import Product from "@/components/ui/product/Product";
import { faNum } from "@/lib/format/faNumber";
import styles from "@/styles/wishlist.module.css";

const WishlistClient = ({ initialItems = [], isLoggedIn = false, variant = "page" }) => {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    const onUpdate = (event) => {
      const ids = new Set((event.detail?.ids || []).map(String));
      setItems((prev) => prev.filter((item) => ids.has(String(item._id))));
    };
    window.addEventListener("wishlist-updated", onUpdate);
    return () => window.removeEventListener("wishlist-updated", onUpdate);
  }, []);

  return (
    <div className={`${styles.wrap} ${variant === "panel" ? styles.panel : ""}`}>
      <div className={styles.head}>
        <p className={styles.title}>محصولات مورد علاقه شما</p>
        {items.length > 0 && (
          <span className={styles.count}>{faNum(items.length)} کالا</span>
        )}
      </div>

      {items.length > 0 ? (
        <section className={styles.grid}>
          {items.map((product) => (
            <Product key={product._id} {...product} />
          ))}
        </section>
      ) : (
        <div className={styles.empty}>
          <FaRegHeart />
          <p>{isLoggedIn ? "لیست علاقه‌مندی خالی است" : "برای دیدن علاقه‌مندی‌ها وارد شوید"}</p>
          <span>
            {isLoggedIn
              ? "هنوز محصولی ذخیره نکرده‌اید. از فروشگاه شروع کنید."
              : "بعد از ورود، محصولات ذخیره‌شده اینجا نمایش داده می‌شوند."}
          </span>
          <Link href={isLoggedIn ? "/category" : "/login-register"}>
            {isLoggedIn ? "رفتن به فروشگاه" : "ورود / عضویت"}
          </Link>
        </div>
      )}
    </div>
  );
};

export default WishlistClient;
