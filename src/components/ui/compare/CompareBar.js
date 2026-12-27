"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TbArrowsExchange, TbX, TbPlus } from "react-icons/tb";
import {
  COMPARE_MAX,
  clearCompare,
  getCompareList,
  removeFromCompare,
} from "@/lib/client/compareStore";
import { faNum } from "@/lib/format/faNumber";
import { notify } from "@/lib/client/notify";
import styles from "./compareBar.module.css";

const CompareBar = () => {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const sync = (event) => {
      setItems(event?.detail?.items || getCompareList());
    };
    sync({ detail: { items: getCompareList() } });
    window.addEventListener("compare-updated", sync);
    return () => window.removeEventListener("compare-updated", sync);
  }, []);

  const hidden =
    pathname.startsWith("/p-admin") ||
    pathname.startsWith("/p-user") ||
    pathname.startsWith("/compare") ||
    items.length === 0;

  useEffect(() => {
    if (hidden) {
      document.body.classList.remove("has_compare_bar");
      return undefined;
    }
    document.body.classList.add("has_compare_bar");
    return () => document.body.classList.remove("has_compare_bar");
  }, [hidden]);

  if (hidden) return null;

  const slots = Array.from({ length: COMPARE_MAX }, (_, index) => items[index] || null);

  const goCompare = () => {
    if (items.length < 2) {
      notify.warning("برای مقایسه حداقل دو محصول انتخاب کنید");
      return;
    }
    router.push("/compare");
  };

  return (
    <aside className={styles.bar} dir="rtl" aria-label="لیست مقایسه">
      <div className={styles.head}>
        <TbArrowsExchange />
        <strong>مقایسه</strong>
        <span>{faNum(items.length)} از {faNum(COMPARE_MAX)}</span>
      </div>

      <div className={styles.slots}>
        {slots.map((item, index) =>
          item ? (
            <div key={item.id} className={styles.slot}>
              <img
                src={item.img || "/images/logo.png"}
                alt={item.name}
                onError={(event) => {
                  event.currentTarget.src = "/images/logo.png";
                }}
              />
              <button
                type="button"
                className={styles.remove}
                aria-label="حذف از مقایسه"
                onClick={() => removeFromCompare(item.id)}
              >
                <TbX />
              </button>
            </div>
          ) : (
            <Link key={`empty-${index}`} href="/category" className={styles.empty_slot}>
              <TbPlus />
            </Link>
          )
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.go}
          onClick={goCompare}
          disabled={items.length < 2}
        >
          مقایسه کن
        </button>
        <button type="button" className={styles.clear} onClick={() => clearCompare()}>
          پاک کردن
        </button>
      </div>
    </aside>
  );
};

export default CompareBar;
