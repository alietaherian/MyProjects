"use client";
import React, { useState, useEffect } from "react";
import styles from "./answerTicketModal.module.css";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import ButtonDots from "@/components/ui/loader/ButtonDots";
import { FiCheck } from "react-icons/fi";   // آیکون تیک صاف

export default function AnswerTicketModal({ ticket, onClose, onAnswerAdded }) {
    const [answerBody, setAnswerBody] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!answerBody.trim()) {
            setError("متن پاسخ را وارد کنید");
            return;
        }
        setError("");

        const answer = {
            ...ticket,
            body: answerBody.trim(),
            ticketID: ticket._id,
        };

        setLoading(true);
        try {
            const res = await fetch("/api/p-admin/user/tickets/reply", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(answer),
            });

            if (res.ok) {
                const savedAnswer = await res.json();
                setSuccess(true);
                if (onAnswerAdded && savedAnswer.answer) {
                    onAnswerAdded(savedAnswer.answer);
                }
            } else {
                const data = await res.json().catch(() => ({}));
                notify.error(data.message || "خطایی در ثبت پاسخ رخ داد");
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
                <h2>پاسخ به تیکت</h2>
                <p className={styles.ticketTitle}>{ticket.title}</p>

                <div className={styles.ticketBody}>
                    <label>متن تیکت</label>
                    <div className={styles.bodyText}>{ticket.body}</div>
                </div>

                {success ? (
                    <div className={styles.successMessage}>
                        <FiCheck className={styles.checkIcon} />   {/* تیک صاف */}
                        <p>پاسخ با موفقیت ثبت شد</p>
                        <div className={styles.actions}>
                            <button type="button" onClick={onClose}>بستن</button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className={styles.field}>
                            <label>متن پاسخ</label>
                            <textarea
                                value={answerBody}
                                onChange={(e) => setAnswerBody(e.target.value)}
                                rows={5}
                                placeholder="پاسخ خود را بنویسید..."
                            />
                            <FieldError>{error}</FieldError>
                        </div>
                        <div className={styles.actions}>
                            <button type="submit" disabled={loading} aria-busy={loading}>
                                {loading ? <ButtonDots /> : "ارسال پاسخ"}
                            </button>
                            <button type="button" onClick={onClose}>انصراف</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}