"use client";
import React, { useState } from "react";
import styles from "@/styles/p-user/dataTable.module.css";
import { FaRegStar, FaStar } from "react-icons/fa";
import { faNum } from "@/lib/format/faNumber";
import ViewCommentModal from "@/components/panel/admin/comments/ViewCommentModal";

const Stars = ({ score = 0 }) => (
  <span className={styles.stars} aria-label={`${faNum(score)} از ۵`}>
    {new Array(score).fill(0).map((_, i) => (
      <FaStar key={`filled-${i}`} />
    ))}
    {new Array(Math.max(0, 5 - score)).fill(0).map((_, i) => (
      <FaRegStar key={`empty-${i}`} />
    ))}
  </span>
);

export default function DataTable({ comments, title }) {
  const [viewedComment, setViewedComment] = useState(null);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        <span>{title}</span>
      </h1>

      {comments.length === 0 ? (
        <div className={styles.empty}>
          <p>کامنتی ثبت نشده است</p>
        </div>
      ) : (
        <>
          <div className={styles.cards}>
            {comments.map((comment, index) => (
              <article key={comment._id || index} className={styles.card}>
                <div className={styles.card_top}>
                  <b>{comment.product?.name || comment.product?._id || "محصول"}</b>
                  <span>{new Date(comment.date).toLocaleDateString("fa-IR")}</span>
                </div>
                <Stars score={comment.score || 0} />
                <div className={styles.card_actions}>
                  <em className={comment.isAccept ? styles.status_ok : styles.status_wait}>
                    {comment.isAccept ? "تایید شده" : "در انتظار تایید"}
                  </em>
                  <button type="button" onClick={() => setViewedComment(comment)}>
                    مشاهده
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className={styles.table_container}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>شناسه</th>
                  <th>تاریخ</th>
                  <th>محصول</th>
                  <th>امتیاز</th>
                  <th>وضعیت</th>
                  <th>مشاهده</th>
                </tr>
              </thead>
              <tbody>
                {comments.map((comment, index) => (
                  <tr key={comment._id || index}>
                    <td>{faNum(index + 1)}</td>
                    <td>{new Date(comment.date).toLocaleDateString("fa-IR")}</td>
                    <td>{comment.product?.name || comment.product?._id || "---"}</td>
                    <td>
                      <Stars score={comment.score || 0} />
                    </td>
                    <td>
                      <button type="button" className={styles.no_check}>
                        {comment.isAccept ? "تایید شده" : "در انتظار تایید"}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setViewedComment(comment)}
                        className={styles.btn}
                      >
                        مشاهده
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {viewedComment && (
        <ViewCommentModal
          comment={viewedComment}
          onClose={() => setViewedComment(null)}
        />
      )}
    </div>
  );
}
