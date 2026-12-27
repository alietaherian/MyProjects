"use client";
import { useEffect, useState } from "react";
import DatePicker from "react-multi-date-picker";
import TimePicker from "react-multi-date-picker/plugins/time_picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import { notify } from "@/lib/client/notify";
import { DEFAULT_HOME_SETTINGS, ANNOUNCE_TONES } from "@/lib/catalog/homeSettings";
import AnnouncementBar from "@/components/layout/announcementBar/AnnouncementBar";
import styles from "./sliders.module.css";
import ButtonDots from "@/components/ui/loader/ButtonDots";

const SLIDER_ITEMS = [
  {
    key: "showLatest",
    title: "جدیدترین محصولات",
    text: "گرید محصولات تازه‌اضافه‌شده در بالای صفحه اصلی",
  },
  {
    key: "showAmazing",
    title: "شگفت‌انگیز",
    text: "اسلایدر تخفیف‌های ویژه با تایمر شمارش‌معکوس",
  },
  {
    key: "showSales",
    title: "پرفروش‌ترین‌ها",
    text: "محصولاتی که بیشتر انتخاب شده‌اند",
  },
  {
    key: "showPopular",
    title: "محبوب‌ترین قهوه‌ها",
    text: "مرتب‌شده بر اساس امتیاز خریداران",
  },
  {
    key: "showBrands",
    title: "محبوب‌ترین برندها",
    text: "کارت‌های برند و دسته‌بندی ریشه",
  },
];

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

const SlidersClient = ({ initialSettings }) => {
  const [settings, setSettings] = useState({
    ...DEFAULT_HOME_SETTINGS,
    ...initialSettings,
  });
  const [endsAt, setEndsAt] = useState(() =>
    toPickerValue(initialSettings?.amazingEndsAt)
  );
  const [announceEndsAt, setAnnounceEndsAt] = useState(() =>
    toPickerValue(initialSettings?.announceEndsAt)
  );
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  useEffect(() => {
    setSettings({ ...DEFAULT_HOME_SETTINGS, ...initialSettings });
    setEndsAt(toPickerValue(initialSettings?.amazingEndsAt));
    setAnnounceEndsAt(toPickerValue(initialSettings?.announceEndsAt));
  }, [initialSettings]);

  const toggle = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const save = async () => {
    const iso = toIsoString(endsAt);
    const announceIso = toIsoString(announceEndsAt);
    if (settings.amazingActive && !iso) {
      return notify.error("برای فعال بودن تایمر، تاریخ و ساعت پایان را انتخاب کنید");
    }
    if (settings.announceTimerActive && !announceIso) {
      return notify.error("برای تایمر نوار اطلاعیه، تاریخ و ساعت پایان را انتخاب کنید");
    }
    if (settings.announceActive && !String(settings.announceText || "").trim() && !String(settings.announceHighlight || "").trim()) {
      return notify.error("برای نمایش نوار اطلاعیه، متن یا عبارت رنگی را وارد کنید");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/settings/home", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...settings,
          amazingEndsAt: iso,
          announceEndsAt: announceIso,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return notify.error(data.message || "ذخیره نشد");
      }
      setSettings({ ...DEFAULT_HOME_SETTINGS, ...data });
      if (data.amazingEndsAt) setEndsAt(toPickerValue(data.amazingEndsAt));
      setAnnounceEndsAt(toPickerValue(data.announceEndsAt));
      notify.success("تنظیمات اسلایدرها ذخیره شد");
    } catch {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.page}>
      <header className={styles.head}>
        <h1>مدیریت اسلایدرها</h1>
        <p>
          نمایش یا پنهان‌کردن هر بخش صفحه اصلی را از اینجا کنترل کنید. تایمر
          شگفت‌انگیز فقط وقتی اسلایدر شگفت‌انگیز روشن باشد دیده می‌شود.
        </p>
      </header>

      <div className={styles.grid}>
        {SLIDER_ITEMS.map((item) => (
          <article key={item.key} className={styles.card}>
            <div>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </div>
            <button
              type="button"
              className={`${styles.switch} ${
                settings[item.key] ? styles.on : ""
              }`}
              onClick={() => toggle(item.key)}
              aria-pressed={!!settings[item.key]}
            >
              <span>{settings[item.key] ? "نمایش" : "مخفی"}</span>
              <i />
            </button>
          </article>
        ))}
      </div>

      <div className={styles.timer_box}>
        <div className={styles.announce_head}>
          <div>
            <h2>نوار اطلاعیه</h2>
            <p>
              بنر بالای سایت برای جشنواره، تخفیف یا پیام کوتاه. با خاموش کردن
              نمایش، از همه صفحات برداشته می‌شود.
            </p>
          </div>
          <button
            type="button"
            className={`${styles.switch} ${
              settings.announceActive ? styles.on : ""
            }`}
            onClick={() => toggle("announceActive")}
            aria-pressed={!!settings.announceActive}
          >
            <span>{settings.announceActive ? "نمایش" : "مخفی"}</span>
            <i />
          </button>
        </div>

        <div className={styles.preview}>
          <span>پیش‌نمایش</span>
          <AnnouncementBar
            settings={{
              ...settings,
              announceActive: true,
              announceHideWhenExpired: false,
              announceEndsAt: toIsoString(announceEndsAt),
            }}
          />
        </div>

        <div className={styles.announce_grid}>
          <div>
            <label>متن اطلاعیه</label>
            <input
              type="text"
              value={settings.announceText || ""}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, announceText: e.target.value }))
              }
              placeholder="متن اصلی نوار"
            />
          </div>
          <div>
            <label>عبارت رنگی</label>
            <input
              type="text"
              value={settings.announceHighlight || ""}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  announceHighlight: e.target.value,
                }))
              }
              placeholder="مثلاً کد تخفیف یا نام جشنواره"
            />
          </div>
          <div className={styles.announce_full}>
            <label>لینک کلیک</label>
            <input
              type="text"
              value={settings.announceHref || ""}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, announceHref: e.target.value }))
              }
              placeholder="/category یا خالی برای بدون لینک"
            />
          </div>
          <div className={styles.announce_full}>
            <label>رنگ زمینه</label>
            <div className={styles.tones}>
              {ANNOUNCE_TONES.map((tone) => (
                <button
                  key={tone.id}
                  type="button"
                  className={`${styles.tone} ${
                    settings.announceTone === tone.id ? styles.tone_on : ""
                  }`}
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, announceTone: tone.id }))
                  }
                >
                  <i style={{ background: tone.bg }} />
                  {tone.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`${styles.timer_row} ${styles.announce_timer}`}>
          <div>
            <label>تاریخ و ساعت پایان تایمر</label>
            <DatePicker
              value={announceEndsAt}
              onChange={setAnnounceEndsAt}
              calendar={persian}
              locale={persian_fa}
              format="YYYY/MM/DD HH:mm"
              plugins={[
                <TimePicker key="announce-time" position="bottom" hideSeconds />,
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
            <label>تایمر شمارش‌معکوس</label>
            <button
              type="button"
              className={`${styles.switch} ${
                settings.announceTimerActive ? styles.on : ""
              }`}
              onClick={() => toggle("announceTimerActive")}
              aria-pressed={!!settings.announceTimerActive}
            >
              <span>{settings.announceTimerActive ? "فعال" : "غیرفعال"}</span>
              <i />
            </button>
          </div>
          <div>
            <label>بعد از پایان تایمر</label>
            <button
              type="button"
              className={`${styles.switch} ${
                settings.announceHideWhenExpired ? styles.on : ""
              }`}
              onClick={() => toggle("announceHideWhenExpired")}
              aria-pressed={!!settings.announceHideWhenExpired}
            >
              <span>
                {settings.announceHideWhenExpired ? "مخفی شود" : "همان بماند"}
              </span>
              <i />
            </button>
          </div>
        </div>
      </div>

      <div className={styles.timer_box}>
        <h2>تایمر شگفت‌انگیز</h2>
        <p>
          تاریخ را از تقویم شمسی و ساعت را از فلش‌های بالا و پایین انتخاب کنید.
        </p>
        <div className={styles.timer_row}>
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
            <label>نمایش تایمر</label>
            <button
              type="button"
              className={`${styles.switch} ${
                settings.amazingActive ? styles.on : ""
              }`}
              onClick={() => toggle("amazingActive")}
              aria-pressed={!!settings.amazingActive}
            >
              <span>{settings.amazingActive ? "فعال" : "غیرفعال"}</span>
              <i />
            </button>
          </div>
        </div>
      </div>

      <button type="button" className={styles.save} onClick={save} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : "ذخیره تنظیمات"}
      </button>
    </section>
  );
};

export default SlidersClient;
