"use client";
import styles from "./product.module.css";
import Link from "next/link";
import { FaRegStar } from "react-icons/fa";
import { IoMdStar } from "react-icons/io";
import { faNum } from "@/lib/format/faNumber";
import { notify, confirmDialog } from "@/lib/client/notify";

const Card = ({ _id, product }) => {
  if (!product) return null;

  const { _id: productId, name, price, score } = product;

  const removeProduct = async () => {
    const ok = await confirmDialog({
      title: "حذف از علاقه‌مندی‌ها",
      text: "آیا از حذف این محصول اطمینان دارید؟",
      confirmText: "بله",
      cancelText: "خیر",
    });
    if (!ok) return;

    const res = await fetch(`/api/wishlist/${productId}`, {
      method: "DELETE",
    });

    if (res.status === 200) {
      notify.success("محصول از علاقه‌مندی‌ها حذف شد");
      location.reload();
    } else {
      notify.error("حذف انجام نشد");
    }
  };

  return (
    <div className={styles.card}>
      <Link href={`/product/${productId}`}>
        <img
          width={283}
          height={283}
          src="https://set-coffee.com/wp-content/uploads/2022/03/ethiopia-430x430.png"
          alt={name}
        />
      </Link>
      <p dir="rtl">{name}</p>
      <div className={styles.row}>
        <div className={styles.stars}>
          {new Array(score || 0).fill(0).map((item, index) => (
            <IoMdStar key={index} className={styles.star_filled} />
          ))}
          {new Array(Math.max(0, 5 - (score || 0))).fill(0).map((item, index) => (
            <FaRegStar key={index} className={styles.star_empty} />
          ))}
        </div>
        <span>{faNum(price ?? 0)} تومان</span>
      </div>
      <button onClick={removeProduct} className={styles.delete_btn}>
        حذف محصول{" "}
      </button>
    </div>
  );
};

export default Card;
