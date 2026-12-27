import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/footer/Footer";
import ShopClient from "@/components/shop/ShopClient";
import { getShopData } from "@/lib/server/shopQuery";
import pageStyles from "@/styles/product.module.css";
import { notFound } from "next/navigation";
import connectToDB from "@/lib/db/connect";
import CategoryModel from "@/lib/db/models/Category";

export async function generateMetadata({ params }) {
  await connectToDB();
  const category = await CategoryModel.findOne({ slug: params.slug })
    .select("title description")
    .lean();
  if (!category) {
    return { title: "فروشگاه | قهوه ست" };
  }
  return {
    title: `${category.title} | فروشگاه قهوه ست`,
    description: category.description || `خرید ${category.title}`,
  };
}

const CategorySlugPage = async ({ params, searchParams }) => {
  const data = await getShopData({ ...(searchParams || {}), slug: params.slug });

  if (data.missing) notFound();

  return (
    <div className={pageStyles.container}>
      <Navbar variant="shop" />
      <div className={pageStyles.contents}>
        <ShopClient
          data={JSON.parse(JSON.stringify(data))}
          slug={params.slug}
        />
      </div>
      <Footer />
    </div>
  );
};

export default CategorySlugPage;
