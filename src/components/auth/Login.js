"use client";
import React, { useState } from "react";
import styles from "./login.module.css";
import fieldStyles from "@/components/ui/form/fieldError.module.css";
import FieldError from "@/components/ui/form/FieldError";
import Link from "next/link";
import Sms from "./Sms";
import { notify } from "@/lib/client/notify";
import { validateEmail } from "@/lib/auth/auth";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { useRouter, useSearchParams } from "next/navigation";
import { afterAuthPath } from "@/lib/auth/afterAuthPath";
import ButtonDots from "@/components/ui/loader/ButtonDots";

const Login = ({ showRegisterForm }) => {
  const [isLoginWithOtp, setIsLoginWithOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const hideOtpForm = () => setIsLoginWithOtp(false);

  const loginWithPassword = async () => {
    const nextErrors = {};
    if (!phoneOrEmail.trim()) {
      nextErrors.phoneOrEmail = "شماره تماس یا ایمیل را وارد کنید";
    } else if (phoneOrEmail.includes("@") && !validateEmail(phoneOrEmail)) {
      nextErrors.phoneOrEmail = "ایمیل وارد شده صحیح نیست";
    }
    if (!password) nextErrors.password = "رمز عبور را وارد کنید";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: phoneOrEmail, password }),
      });

      const data = await res.json();

      if (res.status === 200) {
        notify.success("با موفقیت وارد شدید");
        router.push(afterAuthPath(data.role, redirectUrl));
        router.refresh();
      } else if (res.status === 422 || res.status === 401 || res.status === 400) {
        notify.error(data.message || "کاربری با این اطلاعات یافت نشد");
      } else if (res.status === 500) {
        notify.error("خطای سرور، لطفاً لحظاتی بعد تلاش کنید");
      } else {
        notify.error("خطای ناشناخته");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!isLoginWithOtp ? (
        <>
          <div className={styles.form}>
            <input
              className={`${styles.input} ${errors.phoneOrEmail ? fieldStyles.invalid : ""}`}
              type="text"
              value={phoneOrEmail}
              onChange={(event) => {
                setPhoneOrEmail(event.target.value);
                setErrors((prev) => ({ ...prev, phoneOrEmail: "" }));
              }}
              placeholder="ایمیل/شماره موبایل"
            />
            <FieldError>{errors.phoneOrEmail}</FieldError>

            <div className={styles.password_wrapper}>
              <input
                className={`${styles.input} ${errors.password ? fieldStyles.invalid : ""}`}
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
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

            <div className={styles.checkbox}>
              <input type="checkbox" name="" id="" />
              <p>مرا به یاد داشته باش</p>
            </div>

            <button
              className={styles.btn}
              onClick={loginWithPassword}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? <ButtonDots /> : "ورود"}
            </button>

            <Link href={"/forget-password"} className={styles.forgot_pass}>
              رمز عبور را فراموش کرده اید؟
            </Link>
            <button
              onClick={() => setIsLoginWithOtp(true)}
              className={styles.btn}
            >
              ورود با کد یکبار مصرف
            </button>
            <span>آیا حساب کاربری ندارید؟</span>
            <button onClick={showRegisterForm} className={styles.btn_light}>
              ثبت نام
            </button>
          </div>
          <Link href={"/"} className={styles.redirect_to_home}>
            لغو
          </Link>
        </>
      ) : (
        <Sms hideOtpForm={hideOtpForm} />
      )}
    </>
  );
};

export default Login;
