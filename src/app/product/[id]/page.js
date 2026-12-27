import styles from "@/styles/product.module.css";
import Gallery from "@/components/product/Gallery";
import Details from "@/components/product/Details";
import MoreInfoes from "@/components/product/MoreInfoes";
import Description from "@/components/product/Description";
import Comments from "@/components/product/Comments";
import BrewGuide from "@/components/product/BrewGuide";
import BuyAssurance from "@/components/product/BuyAssurance";
import ProductFaq from "@/components/product/ProductFaq";
import ProductSection from "@/components/product/ProductSection";
import MoreProducts from "@/components/product/MoreProducts";
import Footer from "@/components/layout/footer/Footer";
import Navbar from "@/components/layout/navbar/Navbar";
import ProductModel from "@/lib/db/models/Product";
import connectToDB from "@/lib/db/connect";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { faNum } from "@/lib/format/faNumber";

export const revalidate = 60;

const ProductPage = async ({ params }) => {
  await connectToDB();

  const productID = params.id;

  if (!mongoose.Types.ObjectId.isValid(productID)) {
    notFound();
  }

  const product = await ProductModel.findOne({ _id: productID })
    .populate("comments")
    .populate("category")
    .lean();

  if (!product) {
    notFound();
  }

  const relatedProducts = await ProductModel.find({
    smell: product.smell,
    _id: { $ne: productID },
  })
    .select("name price discount img stock score category")
    .limit(8)
    .lean();

  const productData = JSON.parse(JSON.stringify(product));
  const relatedData = JSON.parse(JSON.stringify(relatedProducts));
  const acceptedCount = (productData.comments || []).filter(
    (comment) => comment.isAccept
  ).length;

  return (
    <div className={styles.container}>
      <Navbar variant="product" />
      <div data-aos="fade-up" className={styles.contents}>
        <article className={styles.product_sheet}>
          <div className={styles.sheet_grid}>
            <Gallery
              images={[product.img]}
              inStock={product.stock > 0}
              name={product.name}
            />
            <div className={styles.sheet_info}>
              <Details product={productData} />
            </div>
          </div>
        </article>

        <div className={styles.stack_card}>
        <ProductSection id="features" kicker="مشخصات" title="ویژگی ها">
          <MoreInfoes product={productData} />
        </ProductSection>

        <ProductSection id="description" kicker="درباره محصول" title="توضیحات">
          <Description product={productData} />
        </ProductSection>

        <ProductSection id="brew" kicker="آماده‌سازی" title="راهنمای دم‌آوری">
          <BrewGuide />
        </ProductSection>

        <ProductSection id="assurance" kicker="خرید مطمئن" title="ارسال، تازگی و ضمانت">
          <BuyAssurance />
        </ProductSection>

        <ProductSection
          id="comments"
          kicker="نظر خریداران"
          title={`نظرات (${faNum(acceptedCount)})`}
        >
          <Comments
            productID={productData._id}
            productName={productData.name}
            comments={productData.comments}
          />
        </ProductSection>

        <ProductSection id="faq" kicker="پیش از خرید" title="سوالات متداول">
          <ProductFaq />
        </ProductSection>

        <ProductSection id="related" kicker="ادامه خرید" title="محصولات مرتبط">
          <MoreProducts relatedProducts={relatedData} hideHeading />
        </ProductSection>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductPage;
