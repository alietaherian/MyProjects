"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  TbArrowsExchange,
  TbShoppingBag,
  TbX,
  TbCheck,
  TbStarFilled,
  TbPlus,
} from "react-icons/tb";
import { faNum } from "@/lib/format/faNumber";
import { getOffer } from "@/lib/catalog/productOffer";
import {
  COMPARE_MAX,
  clearCompare,
  getCompareList,
  removeFromCompare,
} from "@/lib/client/compareStore";
import { notify } from "@/lib/client/notify";
import styles from "@/styles/compare.module.css";

const fallbackImg = "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png";

const CompareClient = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onlyDiff, setOnlyDiff] = useState(false);

  const load = async () => {
    const list = getCompareList();
    if (!list.length) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/compare?ids=${list.map((row) => row.id).join(",")}`);
      const data = res.ok ? await res.json() : { items: [] };
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const onUpdate = () => load();
    window.addEventListener("compare-updated", onUpdate);
    return () => window.removeEventListener("compare-updated", onUpdate);
  }, []);

  const offers = useMemo(
    () => items.map((item) => getOffer(item.price, item.discount)),
    [items]
  );

  const bestPrice = Math.min(...offers.map((offer) => offer.final), Infinity);
  const bestScore = Math.max(...items.map((item) => Number(item.score) || 0), 0);
  const bestOff = Math.max(...offers.map((offer) => offer.off), 0);
  const showAdd = items.length > 0 && items.length < COMPARE_MAX;
  const columns = items.length + (showAdd ? 1 : 0);

  const rows = useMemo(() => {
    if (!items.length) return [];
    const differ = (values) => new Set(values.map((value) => String(value))).size > 1;
    const finals = offers.map((offer) => offer.final);
    const minPrice = Math.min(...finals);
    const offs = offers.map((offer) => offer.off);
    const maxOff = Math.max(...offs);
    const scores = items.map((item) => Number(item.score) || 0);
    const maxScore = Math.max(...scores);

    const spec = (label, values, winner = values.map(() => false)) => ({
      label,
      values,
      differ: differ(values),
      winner,
    });

    return [
      spec(
        "قیمت نهایی",
        offers.map((offer) => `${faNum(offer.final)} تومان`),
        finals.map((value) => value === minPrice)
      ),
      spec(
        "قیمت قبل تخفیف",
        offers.map((offer) => (offer.hasDiscount ? `${faNum(offer.list)} تومان` : "—"))
      ),
      spec(
        "تخفیف",
        offers.map((offer) => (offer.hasDiscount ? `٪${faNum(offer.off)}` : "بدون تخفیف")),
        maxOff > 0 ? offs.map((value) => value === maxOff) : offs.map(() => false)
      ),
      spec(
        "امتیاز",
        items.map((item) => faNum(item.score || 0)),
        scores.map((value) => value === maxScore)
      ),
      spec(
        "موجودی",
        items.map((item) => (Number(item.stock) > 0 ? "موجود" : "ناموجود"))
      ),
      spec(
        "وزن",
        items.map((item) => (item.weight ? `${faNum(item.weight)} گرم` : "—"))
      ),
      spec("عطر و طعم", items.map((item) => item.smell || "—")),
      spec("مناسب برای", items.map((item) => item.suitableFor || "—")),
      spec("دسته‌بندی", items.map((item) => item.category?.title || "قهوه")),
      spec(
        "برچسب‌ها",
        items.map((item) => (item.tags?.length ? item.tags.join("، ") : "—"))
      ),
    ];
  }, [items, offers]);

  const visibleRows = onlyDiff ? rows.filter((row) => row.differ) : rows;

  const addToCart = (product, offer) => {
    if (!(Number(product.stock) > 0)) {
      notify.warning("این محصول ناموجود است");
      return;
    }
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const existing = cart.find((row) => row.id === product._id);
    if (existing) existing.count += 1;
    else {
      cart.push({
        id: product._id,
        name: product.name,
        price: offer.final,
        count: 1,
        image: product.img || "",
      });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new CustomEvent("cart-updated"));
    notify.success("به سبد خرید اضافه شد");
  };

  return (
    <>
      <nav className={styles.breadcrumb}>
        <Link href="/">خانه</Link>
        <span>/</span>
        <Link href="/category">فروشگاه</Link>
        <span>/</span>
        <p>مقایسه محصولات</p>
      </nav>

      <article className={styles.sheet} dir="rtl">
        <header className={styles.hero}>
          <div className={styles.hero_copy}>
            <div className={styles.hero_line}>
              <p className={styles.kicker}>کنار هم ببینید</p>
              <span className={styles.hero_sep} aria-hidden="true" />
              <h1>مقایسه قهوه‌ها</h1>
              <span className={styles.hero_sep} aria-hidden="true" />
              <p className={styles.subtitle}>
                {loading
                  ? "در حال آماده‌سازی…"
                  : `${faNum(items.length)} از ${faNum(COMPARE_MAX)} محصول`}
              </p>
            </div>
          </div>
          {items.length > 0 && (
            <div className={styles.hero_actions}>
              {items.length > 1 && (
                <label className={styles.diff}>
                  <input
                    type="checkbox"
                    checked={onlyDiff}
                    onChange={(event) => setOnlyDiff(event.target.checked)}
                  />
                  فقط تفاوت‌ها
                </label>
              )}
              <button
                type="button"
                className={styles.clear}
                onClick={() => clearCompare()}
              >
                پاک کردن لیست
              </button>
            </div>
          )}
        </header>

        {loading ? (
          <p className={styles.loading}>در حال آماده‌سازی مقایسه…</p>
        ) : items.length === 0 ? (
          <div className={styles.empty}>
            <TbArrowsExchange />
            <p>هنوز محصولی برای مقایسه نیست</p>
            <span>از فروشگاه تا {faNum(COMPARE_MAX)} قهوه را کنار هم بگذارید و تفاوت‌ها را ببینید.</span>
            <Link href="/category">رفتن به فروشگاه</Link>
          </div>
        ) : (
          <>
            {items.length === 1 && (
              <p className={styles.hint}>
                یک محصول دیگر اضافه کنید تا مقایسه کامل شود.
              </p>
            )}
            <div className={styles.body}>
              <div className={styles.scroller}>
                <div
                  className={styles.grid}
                  style={{
                    gridTemplateColumns: `120px repeat(${columns}, minmax(196px, 1fr))`,
                  }}
                >
                  <div className={`${styles.cell} ${styles.label}`}>محصول</div>
                  {items.map((item, index) => {
                    const offer = offers[index];
                    const inStock = Number(item.stock) > 0;
                    return (
                      <div key={item._id} className={`${styles.cell} ${styles.head}`}>
                        <div className={styles.img_wrap}>
                          <Link href={`/product/${item._id}`}>
                            <img
                              src={item.img || fallbackImg}
                              alt={item.name}
                              onError={(event) => {
                                event.currentTarget.src = fallbackImg;
                              }}
                            />
                          </Link>
                          <button
                            type="button"
                            className={styles.drop}
                            onClick={() => removeFromCompare(item._id)}
                            aria-label="حذف از مقایسه"
                          >
                            <TbX />
                          </button>
                        </div>
                        <Link href={`/product/${item._id}`} className={styles.name}>
                          {item.name}
                        </Link>
                        <div className={styles.price}>
                          {offer.hasDiscount && (
                            <span className={styles.old_price}>
                              {faNum(offer.list)} تومان
                            </span>
                          )}
                          <span>{faNum(offer.final)} تومان</span>
                        </div>
                        <div className={styles.badges}>
                          <em className={inStock ? styles.stock_ok : styles.stock_off}>
                            {inStock ? "موجود" : "ناموجود"}
                          </em>
                          {offer.final === bestPrice &&
                            new Set(offers.map((row) => row.final)).size > 1 && (
                              <em className={styles.badge_win}>ارزان‌ترین</em>
                            )}
                          {Number(item.score) === bestScore &&
                            bestScore > 0 &&
                            new Set(items.map((row) => Number(row.score) || 0)).size > 1 && (
                              <em className={styles.badge_score}>
                                <TbStarFilled /> برتر
                              </em>
                            )}
                          {offer.off === bestOff &&
                            bestOff > 0 &&
                            new Set(offers.map((row) => row.off)).size > 1 && (
                              <em className={styles.badge_off}>٪{faNum(offer.off)} تخفیف</em>
                            )}
                        </div>
                        <button
                          type="button"
                          className={styles.cart}
                          onClick={() => addToCart(item, offer)}
                          disabled={!inStock}
                        >
                          <TbShoppingBag />
                          {inStock ? "افزودن به سبد" : "ناموجود"}
                        </button>
                      </div>
                    );
                  })}
                  {showAdd && (
                    <div className={`${styles.cell} ${styles.head} ${styles.add_col}`}>
                      <Link href="/category">
                        <TbPlus />
                        افزودن محصول
                      </Link>
                    </div>
                  )}

                  {visibleRows.map((row) => (
                    <div key={row.label} className={styles.row}>
                      <div className={`${styles.cell} ${styles.label}`}>{row.label}</div>
                      {row.values.map((value, index) => (
                        <div
                          key={`${row.label}-${index}`}
                          className={`${styles.cell} ${row.differ ? styles.diff_cell : ""} ${
                            row.winner[index] ? styles.win : ""
                          }`}
                        >
                          {row.winner[index] ? <TbCheck /> : null}
                          {value}
                        </div>
                      ))}
                      {showAdd && <div className={`${styles.cell} ${styles.add_empty}`}>—</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </article>
    </>
  );
};

export default CompareClient;
