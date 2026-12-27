import Layout from "@/components/layout/AdminPanelLayout";
import connectToDB from "@/lib/db/connect";
import CategoryModel from "@/lib/db/models/Category";
import CategoriesClient from "@/components/panel/admin/categories/CategoriesClient";

export const dynamic = "force-dynamic";

const page = async () => {
    await connectToDB();
    const categories = await CategoryModel.find({}).sort({ createdAt: -1 }).lean();
    return (
        <Layout>
            <CategoriesClient initialCategories={JSON.parse(JSON.stringify(categories))} />
        </Layout>
    );
};

export default page;