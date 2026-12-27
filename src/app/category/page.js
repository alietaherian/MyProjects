import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/footer/Footer";
import ShopClient from "@/components/shop/ShopClient";
import { getShopData } from "@/lib/server/shopQuery";
import pageStyles from "@/styles/product.module.css";

export const metadata = {
  title: "فروشگاه | قهوه ست",
  description: "خرید قهوه و کپسول با فیلتر دسته‌بندی، قیمت و موجودی",
};

const CategoryPage = async ({ searchParams }) => {
  const data = await getShopData(searchParams || {});

  return (
    <div className={pageStyles.container}>
      <Navbar variant="shop" />
      <div className={pageStyles.contents}>
        <ShopClient
          data={JSON.parse(JSON.stringify(data))}
          slug=""
        />
      </div>
      <Footer />
    </div>
  );
};

export default CategoryPage;
