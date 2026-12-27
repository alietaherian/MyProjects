"use client";
import { useEffect, useMemo, useState } from "react";
import { faNum } from "@/lib/format/faNumber";
import { notify } from "@/lib/client/notify";
import FieldError from "@/components/ui/form/FieldError";
import fieldStyles from "@/components/ui/form/fieldError.module.css";
import styles from "@/styles/blogPost.module.css";

const storageKey = (slug) => `getcoffee-article-comments:${slug}`;

const ArticleComments = ({ slug, initialComments = [] }) => {
  const [extra, setExtra] = useState([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey(slug)) || "[]");
      if (Array.isArray(saved)) setExtra(saved);
    } catch {
      setExtra([]);
    }
  }, [slug]);

  const items = useMemo(
    () => [...extra, ...initialComments],
    [extra, initialComments]
  );

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "نام خود را وارد کنید";
    if (!text.trim()) nextErrors.text = "متن دیدگاه را بنویسید";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const entry = { name: name.trim(), text: text.trim(), date: "همین حالا" };
    const nextExtra = [entry, ...extra];
    setExtra(nextExtra);
    localStorage.setItem(storageKey(slug), JSON.stringify(nextExtra));
    setName("");
    setText("");
    notify.success("دیدگاه شما ثبت شد");
  };

  return (
    <section id="comments" className={styles.comments}>
      <h2>
        دیدگاه‌ها
        <span>{faNum(items.length)}</span>
      </h2>
      <form className={styles.comment_form} onSubmit={submit}>
        <input
          className={errors.name ? fieldStyles.invalid : ""}
          name="comment-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((prev) => ({ ...prev, name: "" }));
          }}
          placeholder="نام شما"
        />
        <FieldError>{errors.name}</FieldError>
        <textarea
          className={errors.text ? fieldStyles.invalid : ""}
          name="comment-text"
          rows={3}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setErrors((prev) => ({ ...prev, text: "" }));
          }}
          placeholder="نظر شما درباره این مطلب"
        />
        <FieldError>{errors.text}</FieldError>
        <button type="submit">ارسال دیدگاه</button>
      </form>
      {items.length === 0 ? (
        <p className={styles.empty}>هنوز دیدگاهی برای این مقاله ثبت نشده است.</p>
      ) : (
        <ul className={styles.comment_list}>
          {items.map((item, index) => (
            <li key={`${item.name}-${index}`}>
              <strong>{item.name}</strong>
              <span>{item.date}</span>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default ArticleComments;
