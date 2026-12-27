"use client";
import { useEffect } from "react";
import { faNum } from "@/lib/format/faNumber";
import styles from "@/components/panel/admin/tickets/viewTicketModal.module.css";

export default function ViewCommentModal({ comment, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!comment) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h2>مشاهده دیدگاه</h2>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>کاربر</label>
            <p className={styles.value}>{comment.username || comment.user?.name || "---"}</p>
          </div>
          <div className={styles.field}>
            <label>ایمیل</label>
            <p className={styles.value}>{comment.email || "---"}</p>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>محصول</label>
            <p className={styles.value}>
              {comment.product?.name || comment.product?._id || "---"}
            </p>
          </div>
          <div className={styles.field}>
            <label>امتیاز</label>
            <p className={styles.value}>{faNum(comment.score ?? 0)} از ۵</p>
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>وضعیت</label>
            <p className={styles.value}>
              {comment.isAccept ? "تایید شده" : "در انتظار تایید"}
            </p>
          </div>
          <div className={styles.field}>
            <label>تاریخ</label>
            <p className={styles.value}>
              {comment.date
                ? new Date(comment.date).toLocaleDateString("fa-IR")
                : "---"}
            </p>
          </div>
        </div>

        <div className={styles.field}>
          <label>متن دیدگاه</label>
          <div className={styles.bodyText}>{comment.body}</div>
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
