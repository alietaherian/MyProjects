"use client";
import Link from "next/link";
import styles from "./product.module.css";
import { CiSearch } from "react-icons/ci";
import { TbShoppingBag } from "react-icons/tb";
import { useEffect, useState } from "react";
import { getOffer, isNewProduct } from "@/lib/catalog/productOffer";
import { faNum } from "@/lib/format/faNumber";
import AddToWishlist from "@/components/product/AddToWishlist";
import AddToCompare from "@/components/product/AddToCompare";

const Card = ({ _id, name, price, discount = 0, img, category, stock, variant }) => {
    const [count, setCount] = useState(0);
    const [showNew, setShowNew] = useState(false);
    const offer = getOffer(price, discount);

    useEffect(() => {
        setShowNew(isNewProduct(_id));
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const existing = cart.find(i => i.id === (_id || name));
        if (existing) setCount(existing.count || 0);
    }, [_id, name]);

    const updateCart = (newCart) => {
        localStorage.setItem("cart", JSON.stringify(newCart));
        window.dispatchEvent(new CustomEvent("cart-updated"));
    };

    const addToCart = (e) => {
        e.preventDefault();
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const id = _id || name;
        const existing = cart.find(i => i.id === id);
        if (existing) { existing.count += 1; setCount(existing.count); }
        else { cart.push({ id, name, price: offer.final, count: 1, image: img || "" }); setCount(1); }
        updateCart(cart);
    };

    const increase = (e) => {
        e.stopPropagation(); e.preventDefault();
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const item = cart.find(i => i.id === (_id || name));
        if (item) { item.count += 1; setCount(item.count); }
        updateCart(cart);
    };

    const decrease = (e) => {
        e.stopPropagation(); e.preventDefault();
        const cart = JSON.parse(localStorage.getItem("cart")) || [];
        const idx = cart.findIndex(i => i.id === (_id || name));
        if (idx !== -1) {
            cart[idx].count -= 1;
            if (cart[idx].count <= 0) { cart.splice(idx, 1); setCount(0); }
            else setCount(cart[idx].count);
        }
        updateCart(cart);
    };

    const categoryTitle = category?.title || (typeof category === "string" ? category : null);
    const isInStock = stock === undefined || stock === null || Number(stock) > 0;
    const isShop = variant === "shop";
    const isRail = variant === "rail";

    return (
        <div className={`${styles.card} ${isRail ? styles.rail_card : ""}`}>
            <div className={styles.details_container}>
                {showNew && !isRail && <span className={styles.badge_new}>جدید</span>}
                <div className={`${styles.action_stack} ${isRail ? styles.action_stack_rail : ""}`}>
                    <AddToWishlist
                        productID={_id ? String(_id) : ""}
                        wrapClassName={styles.action_chip}
                        compact
                    />
                    <AddToCompare
                        product={{ _id, name, img, price }}
                        wrapClassName={styles.action_chip}
                        compact
                    />
                </div>
                <Link href={`/product/${_id || ""}`}>
                    <img
                        src={img || "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png"}
                        alt={name}
                        width={430}
                        height={280}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                            e.currentTarget.src = "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png";
                        }}
                    />
                </Link>

                {!isRail && (
                <div className={styles.overlay_actions}>
                    <Link href={`/product/${_id || ""}`} className={styles.overlay_btn}>
                        <CiSearch />
                        مشاهده محصول
                    </Link>

                    {count === 0 ? (
                        <button
                            className={styles.overlay_btn}
                            onClick={isInStock ? addToCart : undefined}
                            disabled={!isInStock}
                        >
                            <TbShoppingBag />
                            {isInStock ? "افزودن به سبد" : "ناموجود"}
                        </button>
                    ) : (
                        <div className={`${styles.overlay_btn} ${styles.counter_btn_wrap}`}>
                            <span className={styles.counter_minus} onClick={decrease}>−</span>
                            <span className={styles.counter_num}>{faNum(count)}</span>
                            <span className={styles.counter_plus} onClick={increase}>+</span>
                        </div>
                    )}
                </div>
                )}
            </div>

            <div className={styles.details}>
                {!isShop && !isRail && categoryTitle && (
                    <span className={styles.categoryLabel}>{categoryTitle}</span>
                )}
                <Link href={`/product/${_id || ""}`}>{name}</Link>
                {offer.hasDiscount ? (
                    <div className={styles.price_wrap}>
                        <span className={styles.old_price}>
                            {faNum(offer.list)} تومان
                        </span>
                        <div className={styles.price_now}>
                            <span className={`${styles.sale_price} ${isShop || isRail ? styles.price_lg : ""}`}>
                                {faNum(offer.final)} تومان
                            </span>
                            <span className={styles.off_badge}>٪{faNum(offer.off)}</span>
                        </div>
                    </div>
                ) : (
                    <span className={`${styles.price} ${isShop || isRail ? styles.price_lg : ""}`}>
                        {faNum(offer.final)} تومان
                    </span>
                )}
            </div>
        </div>
    );
};

export default Card;