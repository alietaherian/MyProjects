"use client";
import Link from "next/link";
import styles from "./table.module.css";
import totalStyles from "./totals.module.css";
import { IoMdClose } from "react-icons/io";
import { useEffect, useState } from "react";
import stateData, { getProvinceCapital } from "@/data/stateData";
import Select from "react-select";
import { notify, confirmDialog } from "@/lib/client/notify";
import { TbShoppingCartX, TbTrash } from "react-icons/tb";
import { faNum } from "@/lib/format/faNumber";
import FieldError from "@/components/ui/form/FieldError";
import {
  SHIPPING_TOMAN,
  buildCheckoutBody,
  validateBuyer,
} from "@/lib/catalog/orderInvoice";

const provinces = stateData().map((item) => {
  const label = String(item.label || "").trim();
  return {
    label,
    value: label,
    cities: item.value,
  };
});

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 44,
    borderColor: state.isFocused ? "#711d1c" : "rgba(113, 29, 28, 0.35)",
    borderWidth: 1.5,
    borderRadius: 8,
    boxShadow: "none",
    backgroundColor: "#fff",
    overflow: "visible",
    "&:hover": { borderColor: "#711d1c" },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "2px 10px",
    overflow: "visible",
    flexWrap: "nowrap",
  }),
  singleValue: (base) => ({
    ...base,
    position: "static",
    transform: "none",
    maxWidth: "100%",
    overflow: "visible",
    textOverflow: "unset",
    whiteSpace: "nowrap",
    margin: 0,
  }),
  input: (base) => ({ ...base, margin: 0, padding: 0 }),
  indicatorsContainer: (base) => ({ ...base, flexShrink: 0 }),
  clearIndicator: (base) => ({ ...base, padding: 4 }),
  dropdownIndicator: (base) => ({ ...base, padding: "4px 8px" }),
  placeholder: (base) => ({ ...base, color: "rgba(26, 14, 9, 0.45)" }),
  menu: (base) => ({ ...base, zIndex: 8 }),
};

const emptyBuyer = {
  name: "",
  phone: "",
  state: "",
  city: "",
  postalCode: "",
  address: "",
};

const Table = () => {
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState("");
  const [totalPrice, setTotalPrice] = useState(0);
  const [discountError, setDiscountError] = useState("");
  const [loading, setLoading] = useState(false);
  const [buyer, setBuyer] = useState(emptyBuyer);
  const [buyerErrors, setBuyerErrors] = useState({});
  const [isGuest, setIsGuest] = useState(true);

  useEffect(() => {
    const localCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(localCart);

    let stored = {};
    try {
      stored = JSON.parse(localStorage.getItem("getcoffee-buyer") || "{}");
    } catch {
      stored = {};
    }

    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((user) => {
        setIsGuest(!user);
        setBuyer((prev) => {
          const next = {
            ...prev,
            ...stored,
            name: stored.name || user?.name || prev.name,
            phone: stored.phone || user?.phone || prev.phone,
          };
          if (next.state && !next.city) {
            const province = provinces.find((item) => item.value === next.state);
            next.city = getProvinceCapital(next.state, province?.cities || []);
          }
          return next;
        });
      })
      .catch(() => {
        if (stored.name || stored.phone) setBuyer((prev) => ({ ...prev, ...stored }));
      });
  }, []);

  const updateBuyer = (field, value) => {
    setBuyer((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "state") {
        const province = provinces.find((item) => item.value === value);
        next.city = value ? getProvinceCapital(value, province?.cities || []) : "";
      }
      try {
        localStorage.setItem("getcoffee-buyer", JSON.stringify(next));
      } catch {}
      return next;
    });
    setBuyerErrors((prev) => ({
      ...prev,
      [field]: "",
      ...(field === "state" ? { city: "" } : {}),
    }));
  };

  const cityOptions = (
    provinces.find((item) => item.value === buyer.state)?.cities || []
  ).map((city) => ({ label: city, value: city }));

  // محاسبهٔ مجدد قیمت کل
  function calcTotalPrice() {
    let price = 0;
    if (cart.length) {
      price = cart.reduce(
        (prev, current) => prev + current.price * current.count,
        0
      );
    }
    setTotalPrice(price);
  }

  useEffect(() => {
    calcTotalPrice();
  }, [cart]);

  // تابع کمکی برای به‌روزرسانی cart و localStorage
  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
    window.dispatchEvent(new CustomEvent("cart-updated"));
  };

  // افزایش تعداد یک محصول
  const increaseCount = (itemId) => {
    const newCart = cart.map((item) =>
      item.id === itemId ? { ...item, count: item.count + 1 } : item
    );
    updateCart(newCart);
  };

  // کاهش تعداد یک محصول
  const decreaseCount = (itemId) => {
    const newCart = cart
      .map((item) =>
        item.id === itemId ? { ...item, count: item.count - 1 } : item
      )
      .filter((item) => item.count > 0);
    updateCart(newCart);
  };

  const removeFromCart = (itemId) => {
    const newCart = cart.filter((item) => item.id !== itemId);
    updateCart(newCart);
  };

  const refreshCart = () => {
    try {
      const localCart = JSON.parse(localStorage.getItem("cart")) || [];
      updateCart(Array.isArray(localCart) ? localCart : []);
      notify.success("سبد خرید به‌روز شد");
    } catch {
      notify.error("خواندن سبد خرید ممکن نشد");
    }
  };

  const clearCart = async () => {
    if (!cart.length) return;
    const ok = await confirmDialog({
      title: "خالی کردن سبد",
      text: "همه محصولات از سبد خرید حذف شوند؟",
      confirmText: "بله",
      cancelText: "خیر",
    });
    if (!ok) return;
    updateCart([]);
    setDiscount("");
    setDiscountError("");
    notify.success("سبد خرید خالی شد");
  };

  const checkDiscount = async () => {
    if (!discount.trim()) {
      setDiscountError("کد تخفیف را وارد کنید");
      return;
    }
    setDiscountError("");

    try {
      const res = await fetch("/api/discounts/use", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: discount }),
      });

      const data = await res.json();

      if (res.status === 404) {
        setDiscountError(data.message || "کد وارد شده یافت نشد");
        return;
      } else if (res.status === 422) {
        setDiscountError(data.message || "حداکثر استفاده از این کد به پایان رسیده");
        return;
      } else if (res.status === 200) {
        const newPrice = totalPrice - (totalPrice * data.percent) / 100;
        setTotalPrice(newPrice);
        notify.success(`کد تخفیف ${data.code} اعمال شد`);
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  const shipping = cart.length ? SHIPPING_TOMAN : 0;
  const payable = totalPrice + shipping;

  const handleCheckout = async () => {
    const { errors, buyer: validBuyer } = validateBuyer(buyer);
    setBuyerErrors(errors);
    if (Object.keys(errors).length) {
      notify.warning("اطلاعات ارسال را کامل کنید");
      return;
    }

    const payload = buildCheckoutBody(cart, {
      mobile: validBuyer.phone,
      description: "خرید از فروشگاه قهوه",
      productTotal: totalPrice,
      customer: validBuyer,
    });
    if (!payload.items.length) {
      notify.warning("سبد خرید معتبر نیست");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/checkout/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        window.location.href = data.paymentUrl;
      } else {
        notify.error(data.message || "مشکلی در اتصال به درگاه پیش آمد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.tabel_container}>
        <div className={styles.table_head}>
          {cart.length > 0 && (
            <button type="button" className={styles.clear_btn} onClick={clearCart}>
              <TbTrash />
              خالی کردن سبد
            </button>
          )}
        </div>
        <div className={styles.table_wrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th> جمع جزء</th>
                <th>تعداد</th>
                <th>قیمت</th>
                <th>محصول</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cart.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={5}>
                    <div className={styles.emptyContent}>
                      <TbShoppingCartX className={styles.emptyIcon} />
                      <p>سبد خرید شما خالی است</p>
                      <span>محصولی به سبد اضافه نکرده‌اید</span>
                      <Link href="/category" className={styles.emptyLink}>
                        رفتن به فروشگاه
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                cart.map((item, index) => (
                  <tr key={item.id || index}>
                    <td data-label="جمع جزء">
                      {faNum(item.count * item.price)} تومان
                    </td>
                    <td data-label="تعداد">
                      <div className={styles.counter}>
                        <span
                          className={styles.counter_btn}
                          onClick={() => decreaseCount(item.id)}
                        >
                          −
                        </span>
                        <span className={styles.counter_value}>
                          {faNum(item.count)}
                        </span>
                        <span
                          className={styles.counter_btn}
                          onClick={() => increaseCount(item.id)}
                        >
                          +
                        </span>
                      </div>
                    </td>
                    <td className={styles.price} data-label="قیمت">
                      {faNum(item.price)} تومان
                    </td>
                    <td className={styles.product} data-label="محصول">
                      <img
                        src={item.image || "https://set-coffee.com/wp-content/uploads/2021/10/041-430x430.png"}
                        alt={item.name}
                        onError={(e) => { e.target.src = "/images/logo.png"; }}
                      />
                      <Link href={`/product/${item.id}`}>{item.name}</Link>
                    </td>
                    <td>
                      <IoMdClose
                        className={styles.delete_icon}
                        onClick={() => removeFromCart(item.id)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <section className={styles.cart_actions}>
          <div className={styles.coupon_box}>
            <div className={styles.coupon_row}>
              <input
                type="text"
                value={discount}
                onChange={(event) => {
                  setDiscount(event.target.value);
                  setDiscountError("");
                }}
                placeholder="کد تخفیف"
              />
              <button
                type="button"
                className={styles.set_off_btn}
                onClick={checkDiscount}
              >
                اعمال کوپن
              </button>
            </div>
            <FieldError>{discountError}</FieldError>
          </div>
          <div className={styles.action_btns}>
            <button type="button" className={styles.update_btn} onClick={refreshCart}>
              بروزرسانی سبد خرید
            </button>
          </div>
        </section>
      </div>

      {/* باکس جمع کل و پرداخت */}
      <div className={totalStyles.totals}>
        <p className={totalStyles.totals_title}>جمع کل سبد خرید</p>

        <div className={totalStyles.subtotal}>
          <p>جمع جزء </p>
          <p>{cart.length === 0 ? "۰" : faNum(totalPrice)} تومان</p>
        </div>

        <p className={totalStyles.motor}>
          پیک موتوری: <strong> {cart.length === 0 ? "۰" : faNum(shipping)} </strong>
        </p>
        <div className={totalStyles.address}>
          <p>حمل و نقل </p>
          <span>پیک موتوری در محدوده انتخابی شما</span>
        </div>

        <div className={totalStyles.buyer}>
          <p className={totalStyles.buyer_title}>
            {isGuest ? "اطلاعات گیرنده (خرید مهمان)" : "اطلاعات ارسال"}
          </p>
          {isGuest && (
            <p className={totalStyles.buyer_hint}>
              بدون ثبت‌نام هم می‌توانید پرداخت کنید. برای پیگیری بعدی، شماره موبایل را درست وارد کنید.
              {" "}
              <Link href="/login-register">ورود / ثبت‌نام</Link>
            </p>
          )}
          <div className={totalStyles.buyer_grid}>
            <div>
              <input
                type="text"
                value={buyer.name}
                onChange={(e) => updateBuyer("name", e.target.value)}
                placeholder="نام و نام خانوادگی"
              />
              <FieldError>{buyerErrors.name}</FieldError>
            </div>
            <div>
              <input
                type="tel"
                value={buyer.phone}
                onChange={(e) => updateBuyer("phone", e.target.value)}
                placeholder="موبایل ۰۹۱۲..."
              />
              <FieldError>{buyerErrors.phone}</FieldError>
            </div>
            <div className={totalStyles.full}>
              <Select
                value={provinces.find((item) => item.value === buyer.state) || null}
                onChange={(option) => updateBuyer("state", option?.value || "")}
                isClearable
                placeholder="استان"
                isRtl
                isSearchable
                options={provinces}
                styles={selectStyles}
              />
              <FieldError>{buyerErrors.state}</FieldError>
            </div>
            <div className={totalStyles.full}>
              <Select
                value={cityOptions.find((item) => item.value === buyer.city) || null}
                onChange={(option) => updateBuyer("city", option?.value || "")}
                isClearable
                placeholder="شهر"
                isRtl
                isSearchable
                isDisabled={!buyer.state}
                options={cityOptions}
                styles={selectStyles}
              />
              <FieldError>{buyerErrors.city}</FieldError>
            </div>
            <div className={totalStyles.full}>
              <input
                type="text"
                value={buyer.postalCode}
                onChange={(e) => updateBuyer("postalCode", e.target.value)}
                placeholder="کد پستی ۱۰ رقمی"
              />
              <FieldError>{buyerErrors.postalCode}</FieldError>
            </div>
            <div className={totalStyles.full}>
              <textarea
                rows={3}
                value={buyer.address}
                onChange={(e) => updateBuyer("address", e.target.value)}
                placeholder="آدرس دقیق پلاک، واحد و محل تحویل"
              />
              <FieldError>{buyerErrors.address}</FieldError>
            </div>
          </div>
        </div>

        <div className={totalStyles.total}>
          <p>مجموع</p>
          <p>{cart.length === 0 ? "۰" : faNum(payable)} تومان</p>
        </div>
        <button
          className={totalStyles.checkout_btn}
          onClick={handleCheckout}
          disabled={loading || cart.length === 0}
        >
          {loading
            ? "...در حال اتصال به درگاه"
            : cart.length === 0
            ? "سبد خرید خالی است"
            : "پرداخت و ثبت نهایی سفارش"}
        </button>
      </div>
    </>
  );
};

export default Table;