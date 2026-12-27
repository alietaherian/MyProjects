"use client";
import { useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify } from "@/lib/client/notify";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import PanelSelect from "@/components/ui/form/PanelSelect";

const toPickerValue = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new DateObject({ date, calendar: persian, locale: persian_fa });
};

const toIsoString = (value) => {
  if (!value) return null;
  const date =
    typeof value.toDate === "function" ? value.toDate() : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
};

const AmazingOfferForm = ({ initialSettings }) => {
  const [active, setActive] = useState(!!initialSettings?.amazingActive);
  const [endsAt, setEndsAt] = useState(() =>
    toPickerValue(initialSettings?.amazingEndsAt)
  );
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    setActive(!!initialSettings?.amazingActive);
    setEndsAt(toPickerValue(initialSettings?.amazingEndsAt));
  }, [initialSettings]);

  const save = async () => {
    const iso = toIsoString(endsAt);
    if (active && !iso) {
      return notify.error("برای فعال بودن تایمر، تاریخ و ساعت پایان را انتخاب کنید");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/settings/amazing-offer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          amazingActive: active,
          amazingEndsAt: iso,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return notify.error(data.message || "ذخیره نشد");
      }
      if (data.amazingEndsAt) {
        setEndsAt(toPickerValue(data.amazingEndsAt));
      }
      notify.success("تایمر شگفت‌انگیز ذخیره شد");
    } catch {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`${styles.discount} ${mobile.form}`}>
      <p>تایمر پیشنهاد شگفت‌انگیز</p>
      <span className={styles.hint}>
        تاریخ را از تقویم شمسی انتخاب کنید و ساعت را هم تنظیم کنید؛ بعد وضعیت را
        «فعال» بگذارید و ذخیره کنید. اسلایدر شگفت‌انگیز فقط محصولاتی را نشان
        می‌دهد که درصد تخفیف دارند.
      </span>
      <div className={`${styles.discount_main} ${mobile.formGrid}`}>
        <div>
          <label>تاریخ و ساعت پایان</label>
          <DatePicker
            value={endsAt}
            onChange={setEndsAt}
            calendar={persian}
            locale={persian_fa}
            format="YYYY/MM/DD HH:mm"
            plugins={[
              <TimePicker key="time" position="bottom" hideSeconds />,
            ]}
            calendarPosition="bottom-right"
            containerClassName={styles.datepicker}
            inputClass={styles.datepicker_input}
            placeholder="مثلاً ۱۴۰۵/۰۵/۳۰  ۲۳:۵۹"
            portal
            disabled={!ready}
          />
        </div>
        <div>
          <label>نمایش تایمر در صفحه اصلی</label>
          <PanelSelect
            aria-label="نمایش تایمر در صفحه اصلی"
            value={active ? "1" : "0"}
            onChange={(next) => setActive(next === "1")}
            options={[
              { value: "1", label: "فعال" },
              { value: "0", label: "غیرفعال" },
            ]}
          />
        </div>
      </div>
      <button type="button" onClick={save} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : "ذخیره تایمر"}
      </button>
    </section>
  );
};

export default AmazingOfferForm;
