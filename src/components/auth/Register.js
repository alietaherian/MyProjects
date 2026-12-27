"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { afterAuthPath } from "@/lib/auth/afterAuthPath";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import { notify, confirmDialog } from "@/lib/client/notify";
import styles from "./register.module.css";
import fieldStyles from "@/components/ui/form/fieldError.module.css";
import FieldError from "@/components/ui/form/FieldError";
import Sms from "./Sms";
import { validateEmail, validatePassword, validatePhone } from "@/lib/auth/auth";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const Register = ({ showloginForm }) => {
  const router = useRouter();
  const [isRegisterWithPass, setIsRegisterWithPass] = useState(false);
  const [isRegisterWithOtp, setIsRegisterWithOtp] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const redirectUrl =
    typeof window !== "undefined"
      ? sessionStorage.getItem("redirectAfterLogin") || "/"
      : "/";

  const hideOtpForm = () => setIsRegisterWithOtp(false);

  const signUp = async () => {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "نام خود را وارد کنید";
    if (!phone.trim()) nextErrors.phone = "شماره موبایل را وارد کنید";
    else if (!validatePhone(phone)) nextErrors.phone = "شماره تماس معتبر نیست";
    if (email && !validateEmail(email)) nextErrors.email = "ایمیل وارد شده معتبر نیست";
    if (!password.trim()) nextErrors.password = "رمز عبور را وارد کنید";
    else if (!validatePassword(password)) {
      nextErrors.password =
        "رمز عبور باید حداقل ۸ کاراکتر، شامل حروف بزرگ و کوچک و عدد باشد";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const user = { name, phone, email, password };

    try {
      setLoading(true);
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      if (res.status === 201) {
        const data = await res.json().catch(() => ({}));
        notify.success("ثبت‌نام با موفقیت انجام شد");
        sessionStorage.removeItem("redirectAfterLogin");
        router.push(afterAuthPath(data.role, redirectUrl));
      } else if (res.status === 422) {
        notify.error("کاربری با این اطلاعات از قبل وجود دارد");
      } else {
        notify.error("خطایی رخ داده، لطفاً دوباره تلاش کنید");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = async () => {
    if (!validatePhone(phone)) {
      setErrors({ phone: "شماره تماس وارد شده معتبر نیست" });
      return;
    }
    setErrors({});

    try {
      const res = await fetch("/api/auth/sms/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, purpose: "register" }),
      });

      if (res.status === 201) {
        notify.success("کد تأیید ارسال شد");
        setIsRegisterWithOtp(true);
      } else if (res.status === 409) {
        const data = await res.json();
        const goLogin = await confirmDialog({
          title: data.message || "این شماره قبلاً ثبت‌نام کرده است",
          text: "می‌خواهید وارد شوید؟",
          confirmText: "ورود",
          cancelText: "بازگشت",
          tone: "default",
        });
        if (goLogin) showloginForm();
      } else if (res.status === 429) {
        const data = await res.json();
        notify.error(data.message || "تعداد درخواست بیش از حد");
      } else {
        const data = await res.json().catch(() => ({ message: "خطایی رخ داد" }));
        notify.error(data.message || "خطا در ارسال کد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  const handleRegisterWithPass = () => {
    if (isRegisterWithPass) signUp();
    else setIsRegisterWithPass(true);
  };

  return (
    <>
      {!isRegisterWithOtp ? (
        <div className={styles.form}>
          <input
            className={`${styles.input} ${errors.name ? fieldStyles.invalid : ""}`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => ({ ...prev, name: "" }));
            }}
            type="text"
            placeholder="نام"
          />
          <FieldError>{errors.name}</FieldError>
          <input
            className={`${styles.input} ${errors.phone ? fieldStyles.invalid : ""}`}
            type="text"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((prev) => ({ ...prev, phone: "" }));
            }}
            placeholder="شماره موبایل"
          />
          <FieldError>{errors.phone}</FieldError>
          <input
            className={`${styles.input} ${errors.email ? fieldStyles.invalid : ""}`}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: "" }));
            }}
            placeholder="ایمیل (دلخواه)"
          />
          <FieldError>{errors.email}</FieldError>

          {isRegisterWithPass && (
            <>
              <div className={styles.password_wrapper}>
                <input
                  className={`${styles.input} ${errors.password ? fieldStyles.invalid : ""}`}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: "" }));
                  }}
                  placeholder="رمز عبور"
                />
                <span
                  className={styles.eye_icon}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <AiOutlineEyeInvisible size={20} />
                  ) : (
                    <AiOutlineEye size={20} />
                  )}
                </span>
              </div>
              <FieldError>{errors.password}</FieldError>
            </>
          )}

          <p
            style={{ marginTop: "1rem" }}
            className={styles.btn}
            onClick={sendOtp}
          >
            ثبت نام با کد تایید
          </p>

          <button
            style={{ marginTop: ".7rem" }}
            onClick={handleRegisterWithPass}
            className={styles.btn}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? <ButtonDots /> : "ثبت نام با رمز عبور"}
          </button>

          <p onClick={showloginForm} className={styles.back_to_login}>
            برگشت به ورود
          </p>
        </div>
      ) : (
        <Sms hideOtpForm={hideOtpForm} phone={phone} />
      )}
      <p className={styles.redirect_to_home}>لغو</p>
    </>
  );
};

export default Register;
