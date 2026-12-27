"use client";
import React, { useEffect } from "react";
import styles from "./viewTicketModal.module.css";

export default function ViewTicketModal({ ticket, onClose }) {
    // بستن با کلید Escape
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <h2>مشاهده تیکت</h2>

                <div className={styles.field}>
                    <label>عنوان</label>
                    <p className={styles.value}>{ticket.title}</p>
                </div>

                <div className={styles.row}>
                    <div className={styles.field}>
                        <label>کاربر</label>
                        <p className={styles.value}>{ticket.user?.name || "---"}</p>
                    </div>
                    <div className={styles.field}>
                        <label>دپارتمان</label>
                        <p className={styles.value}>{ticket.department?.title || "---"}</p>
                    </div>
                </div>

                <div className={styles.row}>
                    <div className={styles.field}>
                        <label>اولویت</label>
                        <p className={styles.value}>
                            {ticket.priority === 3 ? "بالا" : ticket.priority === 2 ? "متوسط" : "کم"}
                        </p>
                    </div>
                    <div className={styles.field}>
                        <label>تاریخ</label>
                        <p className={styles.value}>
                            {new Date(ticket.createdAt).toLocaleDateString("fa-IR")}
                        </p>
                    </div>
                </div>

                <div className={styles.field}>
                    <label>متن تیکت</label>
                    <div className={styles.bodyText}>{ticket.body}</div>
                </div>

                <div className={styles.actions}>
                    <button type="button" onClick={onClose} className={styles.closeBtn}>
                        بستن
                    </button>
                </div>
            </div>
        </div>
    );
}