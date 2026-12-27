"use client";
import Link from "next/link";
import { notify, confirmDialog } from "@/lib/client/notify";
import { faNum } from "@/lib/format/faNumber";
import styles from "@/components/panel/admin/comments/table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";

export default function ArticlesTable({ articles, title, onDelete }) {
  const handleDelete = async (article) => {
    const ok = await confirmDialog({
      title: "حذف مقاله",
      text: `آیا از حذف «${article.title}» اطمینان دارید؟`,
      confirmText: "بله",
      cancelText: "خیر",
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/articles?id=${article._id}`, { method: "DELETE" });
      if (res.ok) {
        onDelete(article._id);
        notify.success("مقاله حذف شد");
      } else {
        const data = await res.json().catch(() => ({}));
        notify.error(data.message || "حذف انجام نشد");
      }
    } catch {
      notify.error("خطا در ارتباط با سرور");
    }
  };

  return (
    <div>
      <h1 className={`${styles.title} ${mobile.heading}`}>
        <span>{title}</span>
      </h1>
      <div className={`${styles.table_container} ${mobile.stack}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>شناسه</th>
              <th>تصویر</th>
              <th>عنوان</th>
              <th>برچسب</th>
              <th>تاریخ</th>
              <th>مشاهده</th>
              <th>حذف</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article, index) => (
              <tr key={article._id || article.slug}>
                <td data-label="شناسه">{faNum(index + 1)}</td>
                <td data-label="تصویر">
                  <img
                    src={article.img}
                    alt={article.title}
                    width={72}
                    height={54}
                    style={{ objectFit: "cover", borderRadius: 6 }}
                  />
                </td>
                <td data-label="عنوان">{article.title}</td>
                <td data-label="برچسب">{article.tag}</td>
                <td data-label="تاریخ">
                  {faNum(article.day)} {article.month} {faNum(article.year)}
                </td>
                <td data-label="مشاهده">
                  <Link href={`/blog/${article.slug}`} className={styles.edit_btn}>
                    مشاهده
                  </Link>
                </td>
                <td data-label="حذف">
                  <button
                    type="button"
                    className={styles.delete_btn}
                    onClick={() => handleDelete(article)}
                    disabled={!article._id}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
