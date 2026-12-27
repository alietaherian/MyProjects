import Navbar from "@/components/layout/navbar/Navbar";
import Banner from "@/components/home/banner/Banner";
import Latest from "@/components/home/latest/Latest";
import ProductRail, {
  BrandRail,
} from "@/components/home/showcase/ProductRail";
import Promote from "@/components/home/promote/Promote";
import Promises from "@/components/home/promises/Promises";
import Articles from "@/components/home/articles/Articles";
import Footer from "@/components/layout/footer/Footer";
import { getHomePageData } from "@/lib/server/homeData";

export const revalidate = 60;

export default async function Home() {
  const {
    latestProducts,
    amazingProducts,
    bestSellers,
    popularCoffees,
    brands,
    navCategories,
    home,
    homeArticles,
  } = await getHomePageData();

  return (
    <>
      <Navbar initialCategories={navCategories} initialSettings={home} />
      <Banner />
      {home.showLatest && <Latest products={latestProducts} />}
      {home.showAmazing && (
        <ProductRail
          theme="amazing"
          title="شگفت‌انگیز"
          href="/category"
          products={amazingProducts}
          showTimer={home.amazingActive}
          endsAt={
            home.amazingEndsAt ? new Date(home.amazingEndsAt).toISOString() : null
          }
        />
      )}
      {home.showSales && (
        <ProductRail
          theme="sales"
          title="پرفروش‌ترین‌ها"
          description="محصولاتی که بیشتر انتخاب شده‌اند"
          href="/category"
          products={bestSellers}
        />
      )}
      {home.showPopular && (
        <ProductRail
          theme="popular"
          title="محبوب‌ترین قهوه‌ها"
          description="بر اساس امتیاز خریداران"
          href="/category"
          products={popularCoffees}
        />
      )}
      {home.showBrands && <BrandRail title="محبوب‌ترین برندها" brands={brands} />}
      <Promises />
      <Promote />
      <Articles variant="home" items={homeArticles} />
      <Footer />
    </>
  );
}
