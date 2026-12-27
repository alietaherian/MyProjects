"use client";
import React, { useState } from "react";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";

function AddDiscount({ onDiscountAdded }) {
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("");
  const [maxUse, setMaxUse] = useState("");
  const [product, setProduct] = useState("turkish");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  async function handleAddDiscount() {
    const nextErrors = {};
    if (!code.trim()) nextErrors.code = "کد تخفیف را وارد کنید";
    if (!percent.trim()) nextErrors.percent = "درصد تخفیف را وارد کنید";
    const percentNum = Number(percent);
    if (percent.trim() && (isNaN(percentNum) || percentNum < 1 || percentNum > 100)) {
      nextErrors.percent = "درصد تخفیف باید عددی بین ۱ تا ۱۰۰ باشد";
    }
    if (maxUse.trim() !== "") {
      const maxUseNum = Number(maxUse);
      if (isNaN(maxUseNum) || maxUseNum < 1) {
        nextErrors.maxUse = "حداکثر استفاده باید عددی مثبت باشد";
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const discount = {
      code: code.trim(),
      percent: percentNum,
      maxUse: maxUse.trim() !== "" ? Number(maxUse) : undefined,
    };

    setLoading(true);
    try {
      const res = await fetch("/api/discounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(discount),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        notify.success("کد تخفیف با موفقیت ایجاد شد");
        setCode("");
        setPercent("");
        setMaxUse("");

        // اگر callback وجود داشت، تخفیف جدید را به والد بده
        if (onDiscountAdded && data.discount) {
          onDiscountAdded(data.discount);
        }
      } else {
        notify.error(data.message || "خطایی رخ داد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`${styles.discount} ${mobile.form}`}>
      <p>افزودن کد تخفیف جدید</p>
      <div className={`${styles.discount_main} ${mobile.formGrid}`}>
        <div>
          <label>شناسه تخفیف</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="لطفا شناسه تخفیف را وارد کنید"
            type="text"
          />
          <FieldError>{errors.code}</FieldError>
        </div>
        <div>
          <label>درصد تخفیف</label>
          <input
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            placeholder="لطفا درصد تخفیف را وارد کنید"
            type="text"
          />
          <FieldError>{errors.percent}</FieldError>
        </div>
        <div>
          <label>حداکثر استفاده</label>
          <input
            value={maxUse}
            onChange={(e) => setMaxUse(e.target.value)}
            placeholder="حداکثر استفاده از کد تخفیف"
            type="text"
          />
          <FieldError>{errors.maxUse}</FieldError>
        </div>
        <div>
          <label>محصول</label>
          <PanelSelect
            aria-label="محصول"
            value={product}
            onChange={setProduct}
            options={[
              { value: "turkish", label: "قهوه ترک" },
              { value: "arabica", label: "قهوه عربیکا" },
              { value: "espresso", label: "قهوه اسپرسو" },
            ]}
          />
        </div>
      </div>
      <button type="button" onClick={handleAddDiscount} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : "افزودن"}
      </button>
    </section>
  );
}

export default AddDiscount;