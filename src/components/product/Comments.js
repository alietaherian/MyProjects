"use client";

import { useState } from "react";
import Comment from "@/components/ui/comment/Comment";
import styles from "./comments.module.css";
import CommentForm from "./CommentForm";

const Comments = ({ productID, productName, comments: initialComments }) => {
  const [comments, setComments] = useState(initialComments || []);

  const handleNewComment = (newComment) => {
    setComments((prev) => [newComment, ...prev]);
  };

  return (
    <div>
      <main className={styles.comments}>
        <div className={styles.user_comments}>
          <p className={styles.title}>
            {comments.filter((comment) => comment.isAccept).length} دیدگاه
            {productName ? ` برای ${productName}` : ""}
          </p>
          <div>
            {comments.length === 0 ? (
              <p className={styles.no_comment}>هنوز دیدگاهی ثبت نشده است.</p>
            ) : (
              comments.map((comment) => comment.isAccept && (
                <Comment key={comment._id} {...comment} />
              ))
            )}
          </div>
        </div>
        <div className={styles.form_bg}>
          <CommentForm
            productID={productID}
            onCommentAdded={handleNewComment}
          />
        </div>
      </main>
    </div>
  );
};

export default Comments;