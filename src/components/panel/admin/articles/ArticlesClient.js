"use client";
import { useState } from "react";
import AddArticle from "./AddArticle";
import ArticlesTable from "./Table";
import styles from "@/components/panel/admin/products/table.module.css";
import mobile from "@/styles/p-admin/adminMobile.module.css";

export default function ArticlesClient({ initialArticles }) {
  const [articles, setArticles] = useState(initialArticles || []);

  const handleAdded = (article) => {
    if (!article) return;
    setArticles((prev) => [article, ...prev]);
  };

  const handleDeleted = (id) => {
    setArticles((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <>
      <AddArticle onArticleAdded={handleAdded} />
      {articles.length === 0 ? (
        <p className={`${styles.empty} ${mobile.empty}`}>مقاله‌ای وجود ندارد</p>
      ) : (
        <ArticlesTable
          articles={articles}
          title="لیست مقالات وبلاگ"
          onDelete={handleDeleted}
        />
      )}
    </>
  );
}
