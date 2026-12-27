"use client";
import { notify } from "@/lib/client/notify";
import { useEffect, useState } from "react";
import { CiHeart } from "react-icons/ci";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { getWishlistSnapshot, loadWishlist } from "@/lib/client/wishlistStore";

function AddToWishlist({ productID, wrapClassName, compact = false }) {
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const id = productID ? String(productID) : "";

  useEffect(() => {
    const sync = (event) => {
      const ids = (event?.detail?.ids || getWishlistSnapshot().ids).map(String);
      setActive(Boolean(id) && ids.includes(id));
    };
    loadWishlist().then(() => sync({ detail: getWishlistSnapshot() }));
    window.addEventListener("wishlist-updated", sync);
    return () => window.removeEventListener("wishlist-updated", sync);
  }, [id]);

  const toggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.nativeEvent?.stopImmediatePropagation) {
      event.nativeEvent.stopImmediatePropagation();
    }
    if (!id) {
      notify.error("شناسه محصول نامعتبر است");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      if (active) {
        const res = await fetch(`/api/wishlist/${id}`, {
          method: "DELETE",
          credentials: "include",
        });
        if (res.status === 401) {
          notify.warning("برای مدیریت علاقه‌مندی‌ ها ابتدا وارد شوید");
          return;
        }
        if (!res.ok) {
          notify.error("حذف انجام نشد");
          return;
        }
        notify.success("از علاقه‌مندی‌ ها حذف شد");
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product: id }),
          credentials: "include",
        });
        if (res.status === 401) {
          notify.warning("برای افزودن به علاقه‌مندی‌ ها ابتدا وارد شوید");
          return;
        }
        if (res.status === 201) {
          notify.success("به علاقه‌مندی‌ ها اضافه شد");
        } else if (res.status === 409) {
          notify.info("قبلاً در علاقه‌مندی‌ هاست");
        } else {
          const data = await res.json().catch(() => ({}));
          notify.error(data.message || "خطایی رخ داد");
          return;
        }
      }
      await loadWishlist();
    } catch {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={wrapClassName}
      onClick={toggle}
      onPointerDown={(event) => event.stopPropagation()}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? "حذف از علاقه‌مندی‌ ها" : "افزودن به علاقه‌مندی‌ ها"}
      title={active ? "در علاقه‌مندی‌ ها" : "افزودن به علاقه‌مندی‌ ها"}
    >
      {active ? <FaHeart /> : compact ? <FaRegHeart /> : <CiHeart />}
      {compact ? null : active ? "در علاقه‌مندی‌ ها" : "علاقه‌مندی‌ ها"}
    </button>
  );
}

export default AddToWishlist;
