import Layout from "@/components/layout/AdminPanelLayout";
import ArticlesClient from "@/components/panel/admin/articles/ArticlesClient";
import { listArticles } from "@/lib/server/articleStore";

export const dynamic = "force-dynamic";

const ArticlesPage = async () => {
  const articles = await listArticles();

  return (
    <Layout>
      <main>
        <ArticlesClient initialArticles={JSON.parse(JSON.stringify(articles))} />
      </main>
    </Layout>
  );
};

export default ArticlesPage;
