"use client";
import Link from "next/link";
import styles from "./articles.module.css";
import Article from "./Article";

const Articles = ({ variant = "light", items = [] }) => {
  if (!Array.isArray(items) || !items.length) return null;

  const tone =
    variant === "home" ? styles.on_home : variant === "shop" ? styles.on_shop : "";

  return (
    <div className={`${styles.container} ${tone}`}>
      <header className={styles.head}>
        {variant !== "home" && <p className={styles.kicker}>مجله قهوه</p>}
        <h2 className={styles.title}>مقالات ما</h2>
        {variant === "home" ? (
          <div className={styles.home_side}>
            <p className={styles.description}>دانستنی‌های جذاب دنیای قهوه</p>
            <Link href="/blog" className={styles.all}>
              مشاهده همه مقالات
            </Link>
          </div>
        ) : (
          <>
            <p className={styles.description}>دانستنی‌های جذاب دنیای قهوه</p>
            <Link href="/blog" className={styles.all}>
              مشاهده همه مقالات
            </Link>
          </>
        )}
      </header>
      <main>
        <div className={styles.grid}>
          {items.map((item) => (
            <Article key={item.slug} {...item} href={`/blog/${item.slug}`} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default Articles;
