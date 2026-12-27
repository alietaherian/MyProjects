import ProductsClient from "@/components/panel/admin/products/ProductsClient";
import Layout from "@/components/layout/AdminPanelLayout";
import connectToDB from "@/lib/db/connect";
import ProductModel from "@/lib/db/models/Product";

const ProductsPage = async () => {
  await connectToDB();
  const products = await ProductModel.find({})
    .sort({ _id: -1 })
    .populate("category", "title slug")   
    .lean();

  return (
    <Layout>
      <main>
        <ProductsClient initialProducts={JSON.parse(JSON.stringify(products))} />
      </main>
    </Layout>
  );
};

export default ProductsPage;