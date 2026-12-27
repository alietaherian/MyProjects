"use client";
import { IoMdStar, IoMdStarOutline } from "react-icons/io";
import styles from "./commentForm.module.css";
import fieldStyles from "@/components/ui/form/fieldError.module.css";
import FieldError from "@/components/ui/form/FieldError";
import { useState, useEffect } from "react";
import { notify } from "@/lib/client/notify";
import ButtonDots from "@/components/ui/loader/ButtonDots";

const CommentForm = ({ productID, onCommentAdded }) => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [score, setScore] = useState(0);
  const [hoverScore, setHoverScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [isSaveUserInfo, setIsSaveUserInfo] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (res.status === 200) {
          const data = await res.json();
          setUser(data);
        }
      } catch (err) {}
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const savedUserInfo = JSON.parse(localStorage.getItem("userInfo"));
    if (savedUserInfo) {
      setUsername(savedUserInfo.username || "");
      setEmail(savedUserInfo.email || "");
      setIsSaveUserInfo(true);
    }
  }, []);

  const setCommentScore = (newScore) => {
    setScore(newScore);
    setHoverScore(null);
    setErrors((prev) => ({ ...prev, score: "" }));
  };

  const resetForm = () => {
    setUsername("");
    setEmail("");
    setBody("");
    setScore(0);
    setHoverScore(null);
    setErrors({});
  };

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const submitComment = async () => {
    if (!user) {
      notify.warning("برای ثبت دیدگاه ابتدا وارد حساب کاربری شوید");
      return;
    }

    const nextErrors = {};
    if (!username.trim()) nextErrors.username = "نام خود را وارد کنید";
    if (!email.trim()) nextErrors.email = "ایمیل را وارد کنید";
    else if (!isValidEmail(email)) nextErrors.email = "ایمیل معتبر نیست";
    if (!body.trim()) nextErrors.body = "دیدگاه خود را بنویسید";
    if (score === 0) nextErrors.score = "امتیاز را انتخاب کنید";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (isSaveUserInfo) {
      localStorage.setItem(
        "userInfo",
        JSON.stringify({ username: username.trim(), email: email.trim() })
      );
    }

    const comment = {
      user: user._id,
      username: username.trim(),
      email: email.trim(),
      body: body.trim(),
      score,
      productID,
    };

    try {
      setLoading(true);
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(comment),
      });

      if (res.status === 201) {
        const savedComment = await res.json();
        notify.success("دیدگاه شما ثبت شد و پس از بررسی نمایش داده می‌شود");
        resetForm();
        onCommentAdded(savedComment);
      } else {
        const errData = await res.json();
        notify.error(errData.message || "خطایی رخ داد");
      }
    } catch (err) {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const effectiveScore = hoverScore !== null ? hoverScore : score;
  const stars = [5, 4, 3, 2, 1];

  return (
    <div className={styles.form}>
      <p className={styles.title}>دیدگاه خود را بنویسید</p>
      <p>
        نشانی ایمیل شما منتشر نخواهد شد. بخش‌های موردنیاز علامت‌گذاری شده‌اند{" "}
        <span style={{ color: "red" }}>*</span>
      </p>

      <div className={styles.rate}>
        <p>امتیاز شما :</p>
        <div>
          {stars.map((star) => (
            <span
              key={star}
              onClick={() => setCommentScore(star)}
              onMouseEnter={() => setHoverScore(star)}
              onMouseLeave={() => setHoverScore(null)}
              style={{ cursor: "pointer" }}
            >
              {effectiveScore >= star ? (
                <IoMdStar style={{ color: "orange" }} />
              ) : (
                <IoMdStarOutline style={{ color: "gray" }} />
              )}
            </span>
          ))}
        </div>
      </div>
      <FieldError>{errors.score}</FieldError>

      <div className={styles.group}>
        <label htmlFor="comment">
          دیدگاه شما
          <span style={{ color: "red" }}>*</span>
        </label>
        <textarea
          className={errors.body ? fieldStyles.invalid : ""}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setErrors((prev) => ({ ...prev, body: "" }));
          }}
          id="comment"
          name="comment"
          cols="45"
          rows="8"
        ></textarea>
        <FieldError>{errors.body}</FieldError>
      </div>

      <div className={styles.groups}>
        <div className={styles.group}>
          <label htmlFor="username">
            نام
            <span style={{ color: "red" }}>*</span>
          </label>
          <input
            className={errors.username ? fieldStyles.invalid : ""}
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setErrors((prev) => ({ ...prev, username: "" }));
            }}
            id="username"
            type="text"
          />
          <FieldError>{errors.username}</FieldError>
        </div>
        <div className={styles.group}>
          <label htmlFor="email">
            ایمیل
            <span style={{ color: "red" }}>*</span>
          </label>
          <input
            className={errors.email ? fieldStyles.invalid : ""}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: "" }));
            }}
            id="email"
            type="email"
          />
          <FieldError>{errors.email}</FieldError>
        </div>
      </div>

      <div className={styles.checkbox}>
        <input
          type="checkbox"
          id="save-info"
          checked={isSaveUserInfo}
          onChange={(e) => setIsSaveUserInfo(e.target.checked)}
        />
        <p>
          ذخیره نام، ایمیل و وبسایت من در مرورگر برای زمانی که دوباره دیدگاهی
          می‌نویسم.
        </p>
      </div>

      <button onClick={submitComment} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : "ثبت"}
      </button>
    </div>
  );
};

export default CommentForm;
