"use client";
import {
  FaStar,
  FaRegStar,
  FaShoppingCart,
  FaTelegram,
  FaLinkedinIn,
  FaPinterest,
  FaTwitter,
  FaInstagram,
  FaCoffee,
  FaLeaf,
  FaTruck,
  FaWeightHanging,
  FaUserFriends,
} from "react-icons/fa";
import { IoCheckmarkCircle, IoShieldCheckmark } from "react-icons/io5";
import styles from "./details.module.css";
import Breadcrumb from "./Breadcrumb";
import AddToWishlist from "./AddToWishlist";
import AddToCompare from "./AddToCompare";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getOffer } from "@/lib/catalog/productOffer";
import { faNum } from "@/lib/format/faNumber";

const Details = ({ product }) => {
  const [cartCount, setCartCount] = useState(0);
  const isInStock = product.stock > 0;
  const offer = getOffer(product.price, product.discount);
  const categoryTitle = product.category?.title || null;
  const score = Math.min(5, Math.max(0, Math.round(Number(product.score) || 0)));
  const acceptedComments = (product.comments || []).filter(
    (comment) => comment.isAccept
  ).length;

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find((item) => item.id === product._id);
    if (existing) {
      setCartCount(existing.count || 0);
    }
  }, [product._id]);

  const syncCart = (newCart) => {
    localStorage.setItem("cart", JSON.stringify(newCart));
    window.dispatchEvent(new CustomEvent("cart-updated"));
  };

  const addToCart = () => {
    if (!isInStock) return;

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find((item) => item.id === product._id);

    if (existing) {
      if (existing.count >= product.stock) return;
      existing.count += 1;
    } else {
      cart.push({
        id: product._id,
        name: product.name,
        price: offer.final,
        count: 1,
        image: product.img || product.image || "",
      });
    }

    syncCart(cart);
    setCartCount(existing ? existing.count : 1);
  };

  const increase = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const item = cart.find((i) => i.id === product._id);

    if (!item || item.count >= product.stock) return;

    item.count += 1;
    syncCart(cart);
    setCartCount(item.count);
  };

  const decrease = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const index = cart.findIndex((i) => i.id === product._id);

    if (index === -1) return;

    const item = cart[index];

    if (item.count <= 1) {
      cart.splice(index, 1);
      syncCart(cart);
      setCartCount(0);
    } else {
      item.count -= 1;
      syncCart(cart);
      setCartCount(item.count);
    }
  };

  return (
    <div className={styles.details_card}>
      <Breadcrumb title={product.name} />

      {categoryTitle && (
        <span className={styles.category_pill}>{categoryTitle}</span>
      )}

      <h1 className={styles.product_name}>{product.name}</h1>

      <div className={styles.rating_row}>
        <div className={styles.stars}>
          {new Array(score).fill(0).map((_, i) => (
            <FaStar key={i} />
          ))}
          {new Array(5 - score).fill(0).map((_, i) => (
            <FaRegStar key={i} />
          ))}
        </div>
        <Link href="#comments" className={styles.rating_count}>
          {faNum(acceptedComments)} دیدگاه
        </Link>
      </div>

      <div className={styles.price_panel}>
        <div>
          <span className={styles.price_label}>قیمت محصول</span>
          {offer.hasDiscount && (
            <span className={styles.old_price}>
              {faNum(offer.list)} تومان
            </span>
          )}
          <div className={styles.price_row}>
            <span className={styles.price_amount}>
              {faNum(offer.final)}
            </span>
            <span className={styles.price_unit}>تومان</span>
            {offer.hasDiscount && (
              <span className={styles.off_badge}>٪{faNum(offer.off)}</span>
            )}
          </div>
        </div>
        {isInStock ? (
          <div className={styles.stock_badge}>
            <span className={styles.stock_dot} />
            <IoCheckmarkCircle className={styles.stock_icon} />
            <span>موجود در انبار</span>
          </div>
        ) : (
          <div className={`${styles.stock_badge} ${styles.stock_out}`}>
            <span className={styles.stock_dot_red} />
            <span>ناموجود</span>
          </div>
        )}
      </div>

      <p className={styles.short_desc}>{product.shortDescription}</p>

      <div className={styles.specs}>
        <div className={styles.spec}>
          <span className={styles.spec_icon}>
            <FaWeightHanging />
          </span>
          <div>
            <span className={styles.spec_label}>وزن</span>
            <strong>{faNum(product.weight)} گرم</strong>
          </div>
        </div>
        <div className={styles.spec}>
          <span className={styles.spec_icon}>
            <FaCoffee />
          </span>
          <div>
            <span className={styles.spec_label}>عطر و بو</span>
            <strong>{product.smell}</strong>
          </div>
        </div>
        <div className={styles.spec}>
          <span className={styles.spec_icon}>
            <FaUserFriends />
          </span>
          <div>
            <span className={styles.spec_label}>مناسب برای</span>
            <strong>{product.suitableFor}</strong>
          </div>
        </div>
      </div>

      {cartCount === 0 ? (
        <button
          className={`${styles.add_btn} ${
            !isInStock ? styles.add_btn_disabled : ""
          }`}
          onClick={isInStock ? addToCart : undefined}
          disabled={!isInStock}
        >
          <FaShoppingCart className={styles.btn_icon} />
          افزودن به سبد خرید
        </button>
      ) : (
        <div className={styles.cart_active}>
          <span className={styles.cart_active_label}>
            <FaShoppingCart />
            در سبد خرید
          </span>
          <div className={styles.counter_pill}>
            <button className={styles.cnt_btn} onClick={increase}>
              +
            </button>
            <span className={styles.cnt_num}>{faNum(cartCount)}</span>
            <button className={styles.cnt_btn} onClick={decrease}>
              −
            </button>
          </div>
        </div>
      )}

      <div className={styles.action_secondary}>
        <AddToWishlist
          productID={product._id ? String(product._id) : ""}
          wrapClassName={styles.wishlist_btn}
        />
        <AddToCompare
          product={product}
          wrapClassName={styles.compare_btn}
        />
      </div>

      <div className={styles.trust}>
        <div className={styles.trust_item}>
          <IoShieldCheckmark />
          <span>ضمانت اصالت</span>
        </div>
        <div className={styles.trust_item}>
          <FaTruck />
          <span>ارسال سریع</span>
        </div>
        <div className={styles.trust_item}>
          <FaLeaf />
          <span>تازگی برشته‌کاری</span>
        </div>
      </div>

      {product.tags?.length > 0 && (
        <div className={styles.meta}>
          <div className={styles.meta_row}>
            <span className={styles.meta_key}>برچسب‌ها:</span>
            <div className={styles.tags_wrap}>
              {product.tags.map((tag, i) => (
                <span key={i} className={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className={styles.share_row}>
        <span className={styles.share_label}>اشتراک‌ گذاری:</span>
        <div className={styles.share_icons}>
          {[
            {
              Icon: FaTelegram,
              href: `https://t.me/share/url?url=${typeof window !== "undefined" ? encodeURIComponent(window.location.href) : ""}`,
            },
            {
              Icon: FaLinkedinIn,
              href: `https://www.linkedin.com/sharing/share-offsite/?url=${typeof window !== "undefined" ? encodeURIComponent(window.location.href) : ""}`,
            },
            {
              Icon: FaPinterest,
              href: `https://pinterest.com/pin/create/button/?url=${typeof window !== "undefined" ? encodeURIComponent(window.location.href) : ""}`,
            },
            {
              Icon: FaTwitter,
              href: `https://twitter.com/intent/tweet?url=${typeof window !== "undefined" ? encodeURIComponent(window.location.href) : ""}`,
            },
            { Icon: FaInstagram, href: "https://www.instagram.com/" },
          ].map(({ Icon, href }, i) => (
            <a
              key={i}
              href={href || "https://www.instagram.com/"}
              target="_blank"
              rel="noreferrer"
              className={styles.share_icon}
            >
              <Icon />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Details;
