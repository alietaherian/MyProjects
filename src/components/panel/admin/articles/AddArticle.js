"use client";
import { useState } from "react";
import ImagePicker from "@/components/ui/form/ImagePicker";
import FieldError from "@/components/ui/form/FieldError";
import { notify } from "@/lib/client/notify";
import { slugify } from "@/lib/format/articleFormat";
import styles from "@/components/panel/admin/products/table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";
import ButtonDots from "@/components/ui/loader/ButtonDots";

const AddArticle = ({ onArticleAdded }) => {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [tag, setTag] = useState("");
  const [author, setAuthor] = useState("گت کافی");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [img, setImg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const onTitleChange = (value) => {
    setTitle(value);
    setSlug((prev) => {
      const auto = slugify(value);
      if (!prev || prev === slugify(title)) return auto;
      return prev;
    });
  };

  const submit = async () => {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = "عنوان مقاله را وارد کنید";
    if (!tag.trim()) nextErrors.tag = "برچسب را وارد کنید";
    if (!excerpt.trim()) nextErrors.excerpt = "خلاصه مقاله را وارد کنید";
    if (!body.trim()) nextErrors.body = "متن مقاله را بنویسید";
    if (!img) nextErrors.img = "تصویر مقاله را انتخاب کنید";
    else {
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (!allowed.includes(img.type)) nextErrors.img = "فرمت تصویر مجاز نیست";
      else if (img.size > 6 * 1024 * 1024) nextErrors.img = "حجم تصویر نباید بیشتر از ۶ مگابایت باشد";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("slug", slugify(slug.trim() || title.trim()));
    formData.append("tag", tag.trim());
    formData.append("author", author.trim() || "گت کافی");
    formData.append("excerpt", excerpt.trim());
    formData.append("body", body.trim());
    formData.append("img", img);

    setLoading(true);
    try {
      const res = await fetch("/api/articles", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        notify.success("مقاله در وبلاگ منتشر شد");
        onArticleAdded?.(data.article);
        setTitle("");
        setSlug("");
        setTag("");
        setAuthor("گت کافی");
        setExcerpt("");
        setBody("");
        setImg(null);
        setErrors({});
      } else {
        notify.error(data.message || "ثبت مقاله انجام نشد");
      }
    } catch {
      notify.error("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`${styles.discount} ${mobile.form}`}>
      <p>افزودن مقاله جدید</p>
      <div className={`${styles.discount_main} ${mobile.formGrid}`}>
        <div>
          <label>عنوان</label>
          <input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="مثلاً راهنمای دم‌آوری فرانسه"
            type="text"
          />
          <FieldError>{errors.title}</FieldError>
        </div>
        <div>
          <label>اسلاگ (آدرس URL)</label>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="french-press-guide"
            type="text"
            dir="ltr"
          />
        </div>
        <div>
          <label>برچسب</label>
          <input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="دم‌آوری، رست، اسپرسو..."
            type="text"
          />
          <FieldError>{errors.tag}</FieldError>
        </div>
        <div>
          <label>نویسنده</label>
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="گت کافی"
            type="text"
          />
        </div>
        <div>
          <label>خلاصه</label>
          <input
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="یک یا دو جمله برای کارت وبلاگ"
            type="text"
          />
          <FieldError>{errors.excerpt}</FieldError>
        </div>
        <div className={styles.image_field}>
          <label>متن مقاله</label>
          <textarea
            className={styles.textarea}
            rows={7}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="هر پاراگراف را با یک خط خالی از هم جدا کنید"
          />
          <FieldError>{errors.body}</FieldError>
        </div>
        <div className={styles.image_field}>
          <label>تصویر مقاله</label>
          <ImagePicker id="articleImage" file={img} onChange={setImg} />
          <FieldError>{errors.img}</FieldError>
        </div>
      </div>
      <button type="button" onClick={submit} disabled={loading} aria-busy={loading}>
        {loading ? <ButtonDots /> : "انتشار در وبلاگ"}
      </button>
    </section>
  );
};

export default AddArticle;
