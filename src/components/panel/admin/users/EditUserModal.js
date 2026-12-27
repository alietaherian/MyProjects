"use client";
import React, { useState, useEffect } from "react";
import styles from "./editUserModal.module.css";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import { validateEmail, validatePhone } from "@/lib/auth/auth";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import { FiCheck } from "react-icons/fi";   // آیکون تیک صاف

export default function EditUserModal({ user, onClose, onUpdate }) {
    const [name, setName] = useState(user.name || "");
    const [email, setEmail] = useState(user.email || "");
    const [phone, setPhone] = useState(user.phone || "");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const nextErrors = {};
        if (!name.trim()) nextErrors.name = "نام را وارد کنید";
        if (email && !validateEmail(email)) nextErrors.email = "ایمیل معتبر نیست";
        if (!phone || !validatePhone(phone)) nextErrors.phone = "شماره تماس معتبر نیست";
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length) return;

        setLoading(true);
        try {
            const res = await fetch("/api/p-admin/user/edit-delete", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: user._id,
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                }),
            });

            const data = await res.json();

            if (res.ok) {
                onUpdate(data.user);
                setSuccess(true);
            } else {
                notify.error(data.message || "خطایی رخ داد");
            }
        } catch (err) {
            notify.error("خطا در ارتباط با سرور");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2>ویرایش کاربر</h2>

                {success ? (
                    <div className={styles.successMessage}>
                        <FiCheck className={styles.checkIcon} />   {/* تیک صاف */}
                        <p>اطلاعات کاربر با موفقیت ویرایش شد</p>
                        <div className={styles.actions}>
                            <button type="button" onClick={onClose}>
                                بستن
                            </button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className={styles.field}>
                            <label>نام</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                            <FieldError>{errors.name}</FieldError>
                        </div>
                        <div className={styles.field}>
                            <label>ایمیل</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <FieldError>{errors.email}</FieldError>
                        </div>
                        <div className={styles.field}>
                            <label>شماره تماس</label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                            <FieldError>{errors.phone}</FieldError>
                        </div>
                        <div className={styles.actions}>
                            <button type="submit" disabled={loading} aria-busy={loading}>
                                {loading ? <ButtonDots /> : "ذخیره"}
                            </button>
                            <button type="button" onClick={onClose}>
                                انصراف
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}