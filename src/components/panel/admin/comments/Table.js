"use client";
import React, { useState } from "react";
import styles from "./table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import { notify } from "@/lib/client/notify";
import { faNum } from "@/lib/format/faNumber";
import ViewCommentModal from "./ViewCommentModal";

export default function DataTable({ comments: initialComments, title }) {
  const [comments, setComments] = useState(initialComments);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewedComment, setViewedComment] = useState(null);

  const openViewModal = (comment) => {
    setViewedComment(comment);
    setIsViewModalOpen(true);
  };
  const closeViewModal = () => {
    setViewedComment(null);
    setIsViewModalOpen(false);
  };

  const acceptComment = async (commentID) => {
    try {
      const res = await fetch("/api/comments/accept", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: commentID }),
      });
      const data = await res.json();
      if (res.ok) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentID ? { ...c, isAccept: true } : c))
        );
        notify.success("کامنت با موفقیت تایید شد");
      } else {
        notify.error(data.message || "عملیات با خطا مواجه شد");
      }
    } catch {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  const rejectComment = async (commentID) => {
    try {
      const res = await fetch("/api/comments/reject", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: commentID }),
      });
      const data = await res.json();
      if (res.ok) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentID ? { ...c, isAccept: false } : c))
        );
        notify.success("کامنت با موفقیت رد شد");
      } else {
        notify.error(data.message || "عملیات با خطا مواجه شد");
      }
    } catch {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  return (
    <div>
      <div>
        <h1 className={`${styles.title} ${mobile.heading}`}>
          <span>{title}</span>
        </h1>
      </div>
      <div className={`${styles.table_container} ${mobile.stack}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>شناسه</th>
              <th>کاربر</th>
              <th>ایمیل</th>
              <th>امتیاز</th>
              <th>محصول</th>
              <th>تاریخ ثبت</th>
              <th>مشاهده</th>
              <th>ویرایش</th>
              <th>حذف</th>
              <th>تایید / رد</th>
              <th>پاسخ</th>
              <th>بن</th>
            </tr>
          </thead>
          <tbody>
            {comments.map((comment, index) => (
              <tr key={comment._id} data-tone={comment.isAccept ? "ok" : "bad"}>
                <td
                  className={`${comment.isAccept ? styles.accept : styles.reject} ${mobile.toneId}`}
                  data-label="شناسه"
                >
                  <span className={mobile.toneValue}>
                    <span className={mobile.toneIndex}>{faNum(index + 1)}</span>
                    <span className={`${mobile.toneChip} ${comment.isAccept ? mobile.toneOk : mobile.toneBad}`}>
                      {comment.isAccept ? "تایید شده" : "در انتظار"}
                    </span>
                  </span>
                </td>
                <td data-label="کاربر">{comment.username}</td>
                <td data-label="ایمیل">{comment.email}</td>
                <td data-label="امتیاز">{faNum(comment.score)}</td>
                <td data-label="محصول">{comment.product?.name || "---"}</td>
                <td data-label="تاریخ">{new Date(comment.date).toLocaleDateString("fa-IR")}</td>
                <td data-label="مشاهده">
                  <button type="button" className={styles.edit_btn} onClick={() => openViewModal(comment)}>
                    مشاهده
                  </button>
                </td>
                <td>
                  <button type="button" className={styles.edit_btn}>ویرایش</button>
                </td>
                <td>
                  <button type="button" className={styles.delete_btn}>حذف</button>
                </td>
                <td data-label="وضعیت">
                  {comment.isAccept ? (
                    <button type="button" className={styles.delete_btn} onClick={() => rejectComment(comment._id)}>
                      رد
                    </button>
                  ) : (
                    <button type="button" className={styles.delete_btn} onClick={() => acceptComment(comment._id)}>
                      تایید
                    </button>
                  )}
                </td>
                <td>
                  <button type="button" className={styles.delete_btn}>پاسخ</button>
                </td>
                <td>
                  <button type="button" className={styles.delete_btn}>بن</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isViewModalOpen && (
        <ViewCommentModal comment={viewedComment} onClose={closeViewModal} />
      )}
    </div>
  );
}