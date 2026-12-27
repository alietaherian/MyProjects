"use client";
import { useState } from "react";
import styles from "./form.module.css";
import fieldStyles from "@/components/ui/form/fieldError.module.css";
import FieldError from "@/components/ui/form/FieldError";
import { notify } from "@/lib/client/notify";
import ButtonDots from "@/components/ui/loader/ButtonDots";

const Form = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const isValidEmail = (value) => {
    const trimmed = value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(trimmed)) return false;

    const [localPart, domain] = trimmed.split("@");
    if (localPart.startsWith(".") || localPart.endsWith(".")) return false;
    if (domain.startsWith(".") || domain.endsWith(".")) return false;
    if (localPart.includes("..") || domain.includes("..")) return false;

    const tld = domain.split(".").pop();
    return /^[a-zA-Z]{2,}$/.test(tld);
  };

  const isValidPhone = (value) => /^(\+98|0)?9\d{9}$/.test(value.trim());

  const submitMessage = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "نام خود را وارد کنید";
    if (!email.trim()) nextErrors.email = "ایمیل را وارد کنید";
    else if (!isValidEmail(email)) nextErrors.email = "ایمیل معتبر نیست";
    if (!phone.trim()) nextErrors.phone = "شماره تماس را وارد کنید";
    else if (!isValidPhone(phone)) nextErrors.phone = "شماره تماس معتبر نیست";
    if (!message.trim()) nextErrors.message = "درخواست خود را بنویسید";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const contact = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      company: company.trim(),
      message: message.trim(),
    };

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });

      if (res.status === 201) {
        setEmail("");
        setName("");
        setCompany("");
        setPhone("");
        setMessage("");
        notify.success("پیغام شما با موفقیت ثبت شد");
      } else {
        const errorData = await res.json().catch(() => ({ message: "خطایی رخ داد" }));
        notify.error(errorData.message || "خطایی رخ داد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={submitMessage}>
      <span>فرم تماس با ما</span>
      <p>برای تماس با ما می توانید فرم زیر را تکمیل کنید</p>
      <div className={styles.group}>
        <label>
          نام و نام خانوادگی <span style={{ color: "red" }}>*</span>
        </label>
        <input
          className={errors.name ? fieldStyles.invalid : ""}
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((prev) => ({ ...prev, name: "" }));
          }}
          placeholder="مثلاً علی محمدی"
          tabIndex={1}
        />
        <FieldError>{errors.name}</FieldError>
      </div>
      <div className={styles.group}>
        <label>
          آدرس ایمیل <span style={{ color: "red" }}>*</span>
        </label>
        <input
          className={errors.email ? fieldStyles.invalid : ""}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((prev) => ({ ...prev, email: "" }));
          }}
          placeholder="you@email.com"
          tabIndex={2}
        />
        <FieldError>{errors.email}</FieldError>
      </div>

      <div className={styles.groups}>
        <div className={styles.group}>
          <label>
            شماره تماس <span style={{ color: "red" }}>*</span>
          </label>
          <input
            className={errors.phone ? fieldStyles.invalid : ""}
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((prev) => ({ ...prev, phone: "" }));
            }}
            placeholder="0912xxxxxxx"
            tabIndex={3}
          />
          <FieldError>{errors.phone}</FieldError>
        </div>
        <div className={styles.group}>
          <label>نام شرکت</label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            tabIndex={4}
          />
        </div>
      </div>

      <div className={styles.group}>
        <label>
          درخواست شما <span style={{ color: "red" }}>*</span>
        </label>
        <textarea
          className={errors.message ? fieldStyles.invalid : ""}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setErrors((prev) => ({ ...prev, message: "" }));
          }}
          placeholder="پیام یا سوال خود را بنویسید"
          cols="30"
          rows="3"
          tabIndex={5}
        ></textarea>
        <FieldError>{errors.message}</FieldError>
      </div>

      <button type="submit" disabled={loading} tabIndex={6} aria-busy={loading}>
        {loading ? <ButtonDots /> : "ارسال"}
      </button>
    </form>
  );
};

export default Form;
