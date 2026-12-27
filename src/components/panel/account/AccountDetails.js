"use client";
import React, { useEffect, useState } from "react";
import styles from "@/styles/p-user/accountDetails.module.css";
import fieldStyles from "@/components/ui/form/fieldError.module.css";
import FieldError from "@/components/ui/form/FieldError";
import { notify } from "@/lib/client/notify";
import { validateEmail, validatePhone } from "@/lib/auth/auth";
import { IoCloudUploadOutline } from "react-icons/io5";
import { MdOutlineDelete } from "react-icons/md";

function AccountDetails() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const getUser = async () => {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setName(data.name);
      setEmail(data.email);
      setPhone(data.phone);
    };
    getUser();
  }, []);

  const updateUser = async () => {
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "نام خود را وارد کنید";
    if (email && !validateEmail(email)) nextErrors.email = "ایمیل وارد شده معتبر نیست";
    if (!phone.trim()) nextErrors.phone = "شماره تماس را وارد کنید";
    else if (!validatePhone(phone)) nextErrors.phone = "شماره تماس معتبر نیست";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const userNewInfos = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    };

    try {
      const res = await fetch("/api/p-user/user/edit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userNewInfos),
      });

      const data = await res.json();

      if (res.ok) {
        notify.success("اطلاعات ویرایش شد. دوباره وارد شوید");
        await fetch("/api/auth/signout", { method: "POST" });
        location.replace("/login-register?redirect=%2Fp-user");
      } else {
        notify.error(data.message || "خطایی رخ داد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  return (
    <main>
      <div className={styles.details}>
        <h1 className={styles.title}>
          <span>جزئیات اکانت</span>
        </h1>
        <div className={styles.details_main}>
          <section>
            <div>
              <label>نام کاربری</label>
              <input
                className={errors.name ? fieldStyles.invalid : ""}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setErrors((prev) => ({ ...prev, name: "" }));
                }}
                placeholder="لطفا نام کاربری خود را وارد کنید"
                type="text"
              />
              <FieldError>{errors.name}</FieldError>
            </div>
            <div>
              <label>ایمیل</label>
              <input
                className={errors.email ? fieldStyles.invalid : ""}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((prev) => ({ ...prev, email: "" }));
                }}
                placeholder="لطفا ایمیل خود را وارد کنید"
                type="text"
              />
              <FieldError>{errors.email}</FieldError>
            </div>
            <div>
              <label>شماره تماس</label>
              <input
                className={errors.phone ? fieldStyles.invalid : ""}
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setErrors((prev) => ({ ...prev, phone: "" }));
                }}
                placeholder="لطفا شماره تماس خود را وارد کنید"
                type="number"
              />
              <FieldError>{errors.phone}</FieldError>
            </div>
          </section>
          <section>
            <div className={styles.uploader}>
              <img src="/images/Profile-2.png" alt="" />
              <div>
                <div>
                  <button>
                    <IoCloudUploadOutline />
                    تغییر
                  </button>
                  <input type="file" name="" id="" />
                </div>
                <button>
                  <MdOutlineDelete />
                  حذف
                </button>
              </div>
            </div>
            <div>
              <label>رمز عبور</label>
              <div className={styles.password_group}>
                <input type="password" />
                <button>تغییر رمز عبور</button>
              </div>
            </div>
          </section>
        </div>
        <button
          type="submit"
          onClick={updateUser}
          className={styles.submit_btn}
        >
          ثبت تغییرات
        </button>
      </div>
    </main>
  );
}

export default AccountDetails;