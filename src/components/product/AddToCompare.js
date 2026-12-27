"use client";
import { notify } from "@/lib/client/notify";
import { useEffect, useState } from "react";
import { TbArrowsExchange } from "react-icons/tb";
import {
  COMPARE_MAX,
  addToCompare,
  isInCompare,
  removeFromCompare,
} from "@/lib/client/compareStore";

function AddToCompare({ product, wrapClassName, compact = false }) {
  const id = product?._id ? String(product._id) : "";
  const [active, setActive] = useState(false);

  useEffect(() => {
    const sync = () => setActive(Boolean(id) && isInCompare(id));
    sync();
    window.addEventListener("compare-updated", sync);
    return () => window.removeEventListener("compare-updated", sync);
  }, [id]);

  const toggle = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.nativeEvent?.stopImmediatePropagation) {
      event.nativeEvent.stopImmediatePropagation();
    }
    if (!id) {
      notify.error("شناسه محصول نامعتبر است");
      return;
    }
    if (active) {
      removeFromCompare(id);
      notify.info("از مقایسه حذف شد");
      return;
    }
    const result = addToCompare({
      id,
      name: product.name,
      img: product.img,
      price: product.price,
    });
    if (result.full) {
      notify.warning(`حداکثر ${COMPARE_MAX} محصول می‌توانید مقایسه کنید`);
      return;
    }
    notify.success("به مقایسه اضافه شد");
  };

  return (
    <button
      type="button"
      className={wrapClassName}
      onClick={toggle}
      onPointerDown={(event) => event.stopPropagation()}
      aria-pressed={active}
      aria-label={active ? "حذف از مقایسه" : "افزودن به مقایسه"}
      title={active ? "در لیست مقایسه" : "افزودن به مقایسه"}
    >
      <TbArrowsExchange />
      {compact ? null : active ? "در مقایسه" : "مقایسه"}
    </button>
  );
}

export default AddToCompare;
