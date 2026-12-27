import Navbar from "@/components/layout/navbar/Navbar";
import Footer from "@/components/layout/footer/Footer";
import CompareClient from "@/components/compare/CompareClient";
import pageStyles from "@/styles/product.module.css";

export const metadata = {
  title: "مقایسه محصولات | گت کافی",
};

export const revalidate = 120;

const ComparePage = async () => {
  return (
    <div className={pageStyles.container}>
      <Navbar variant="shop" />
      <div className={pageStyles.contents}>
        <CompareClient />
      </div>
      <Footer />
    </div>
  );
};

export default ComparePage;
