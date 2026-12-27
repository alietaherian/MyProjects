"use client";

import { useState } from "react";
import { authTypes } from "@/lib/auth/constants";

import Login from "@/components/auth/Login";
import Register from "@/components/auth/Register";
import styles from "@/styles/login-register.module.css";
import loginStyles from "@/components/auth/login.module.css";

export default function LoginRegisterPage() {
  const [authType, setAuthType] = useState(authTypes.LOGIN);

  const showRegisterForm = () => setAuthType(authTypes.REGISTER);
  const showLoginForm = () => setAuthType(authTypes.LOGIN);

  return (
    <div className={styles.login_register}>
      <div className={styles.form_bg} data-aos="fade-up">
        <img
          src="/images/logo.png"
          alt="لوگو"
          className={loginStyles.logo}
        />

        {authType === authTypes.LOGIN ? (
          <Login showRegisterForm={showRegisterForm} />
        ) : (
          <Register showloginForm={showLoginForm} />
        )}
      </div>

      <section className={styles.image_wrap}>
        <img src="/images/login_register.png" alt="login register" />
      </section>
    </div>
  );
}
