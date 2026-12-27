import React from "react";
import styles from "@/styles/forget-password.module.css";
import loginStyles from "@/components/auth/login.module.css";
import Link from "next/link";

const ForgotPasswordPage = () => {
  return (
    <div className={styles.forgot_password}>
      <div data-aos="fade-up" className={styles.bg}>
        <img
          src="/images/logo.png"
          alt="لوگو"
          className={loginStyles.logo}
        />

        <div className={styles.form}>
          <input
            className={styles.input}
            type="text"
            placeholder="ایمیل / شماره موبایل"
          />

          <button style={{ marginTop: "1rem" }} className={styles.btn}>
            بازنشانی رمزعبور
          </button>

          <Link href="/login-register" className={styles.back_to_login}>
            برگشت به ورود
          </Link>
        </div>

        <Link href="/login-register" className={styles.redirect_to_home}>
          لغو
        </Link>
      </div>

      <section className={styles.image_wrap}>
        <img src="/images/login_register.png" alt="login register" />
      </section>
    </div>
  );
};

export default ForgotPasswordPage;