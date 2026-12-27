import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import Article from "@/components/home/articles/Article";
import { listArticles } from "@/lib/server/articleStore";
import styles from "@/styles/blog.module.css";

export const revalidate = 60;

export const metadata = {
  title: "وبلاگ | گت کافی",
  description: "مقالات دم‌آوری، رست و انتخاب دانه قهوه",
};

const BlogPage = async () => {
  const articles = await listArticles();

  return (
    <>
      <Navbar variant="shop" />
      <Breadcrumb route="وبلاگ" />
      <div className={styles.page}>
        <header className={styles.head}>
          <p>مجله قهوه</p>
          <h1>از رست تا فنجان</h1>
          <span>راهنمای کوتاه برای خرید، نگهداری و دم‌آوری بهتر</span>
        </header>
        {articles.length === 0 ? (
          <p className={styles.empty}>هنوز مقاله‌ای در وبلاگ منتشر نشده است.</p>
        ) : (
          <div className={styles.grid}>
            {articles.map((item) => (
              <Article key={item.slug} {...item} href={`/blog/${item.slug}`} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default BlogPage;
