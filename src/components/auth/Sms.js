"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { afterAuthPath } from "@/lib/auth/afterAuthPath";
import { notify } from "@/lib/client/notify";
import styles from "./sms.module.css";
import FieldError from "@/components/ui/form/FieldError";
import ButtonDots from "@/components/ui/loader/ButtonDots";

const Sms = ({ hideOtpForm, phone }) => {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");

  const redirectUrl =
    typeof window !== "undefined"
      ? sessionStorage.getItem("redirectAfterLogin") || "/"
      : "/";

  const verifyCode = async () => {
    if (!code.trim()) {
      setError("کد تأیید را وارد کنید");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/sms/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: code.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        notify.success("ورود با موفقیت انجام شد");
        sessionStorage.removeItem("redirectAfterLogin");
        router.push(afterAuthPath(data.role, redirectUrl));
      } else {
        notify.error(data.message || "کد وارد شده صحیح نیست");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    if (!phone) {
      notify.error("شماره موبایل نامعتبر است");
      return;
    }

    setResending(true);
    try {
      const res = await fetch("/api/auth/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      if (res.ok) {
        notify.success("کد تأیید دوباره ارسال شد");
      } else {
        const data = await res.json().catch(() => ({}));
        notify.error(data.message || "خطا در ارسال مجدد کد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <div className={styles.form}>
        <p>کد تایید</p>
        <span className={styles.code_title}>
          لطفاً کد تأیید ارسال شده را تایپ کنید
        </span>
        <span className={styles.number}>{phone}</span>
        <input
          className={styles.input}
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
          }}
          placeholder="کد ۵ رقمی"
        />
        <FieldError>{error}</FieldError>
        <button
          style={{ marginTop: "1rem" }}
          className={styles.btn}
          onClick={verifyCode}
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? <ButtonDots /> : "ثبت کد تایید"}
        </button>
        <button
          className={styles.send_again_code}
          onClick={resendCode}
          disabled={resending}
          aria-busy={resending}
        >
          {resending ? <ButtonDots /> : "ارسال مجدد کد یکبار مصرف"}
        </button>
      </div>
      <p onClick={hideOtpForm} className={styles.redirect_to_home}>
        لغو
      </p>
    </>
  );
};

export default Sms;
