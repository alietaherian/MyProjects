import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb from "@/components/ui/breadcrumb/Breadcrumb";
import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import Article from "@/components/home/articles/Article";
import ArticleComments from "@/components/blog/ArticleComments";
import { getArticleBySlug, getRelatedArticlesBySlug } from "@/lib/server/articleStore";
import { faNum } from "@/lib/format/faNumber";
import styles from "@/styles/blogPost.module.css";

export const revalidate = 60;

export const generateMetadata = async ({ params }) => {
  const article = await getArticleBySlug(params.slug);
  return {
    title: article ? `${article.title} | گت کافی` : "مقاله | گت کافی",
    description: article?.excerpt || "مقاله مجله قهوه گت کافی",
  };
};

const BlogPostPage = async ({ params }) => {
  const article = await getArticleBySlug(params.slug);
  if (!article) notFound();
  const related = await getRelatedArticlesBySlug(article.slug);

  return (
    <>
      <Navbar variant="shop" />
      <Breadcrumb
        title="وبلاگ"
        items={[
          { href: "/", label: "خانه" },
          { href: "/blog", label: "وبلاگ" },
          { label: article.title },
        ]}
      />
      <article className={styles.post}>
        <div className={styles.hero}>
          <img src={article.img} alt={article.title} />
        </div>
        <p className={styles.tag}>{article.tag}</p>
        <h1>{article.title}</h1>
        <div className={styles.meta}>
          <span>{article.author}</span>
          <span>
            {faNum(article.day)} {article.month} {faNum(article.year)}
          </span>
          <span>{faNum(article.comments?.length || 0)} دیدگاه</span>
        </div>
        {article.body.map((paragraph, index) => (
          <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
        ))}
        <Link href="/blog" className={styles.back}>
          بازگشت به وبلاگ
        </Link>
        <ArticleComments
          slug={article.slug}
          initialComments={article.comments || []}
        />
      </article>
      {related.length > 0 && (
        <section className={styles.related}>
          <h2>مقالات مرتبط</h2>
          <div className={styles.related_grid}>
            {related.map((item) => (
              <Article key={item.slug} {...item} href={`/blog/${item.slug}`} />
            ))}
          </div>
        </section>
      )}
      <Footer />
    </>
  );
};

export default BlogPostPage;
