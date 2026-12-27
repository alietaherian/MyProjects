import DiscountsClient from "@/components/panel/admin/discounts/DiscountsClient";
import Layout from "@/components/layout/AdminPanelLayout";
import connectToDB from "@/lib/db/connect";
import DiscountModel from "@/lib/db/models/Discount";

export const dynamic = "force-dynamic";

const Discounts = async () => {
  await connectToDB();
  const discounts = await DiscountModel.find({}).lean();

  return (
    <Layout>
      <main>
        <DiscountsClient
          initialDiscounts={JSON.parse(JSON.stringify(discounts))}
        />
      </main>
    </Layout>
  );
};

export default Discounts;
