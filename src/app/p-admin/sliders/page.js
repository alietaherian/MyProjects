import Layout from "@/components/layout/AdminPanelLayout";
import SlidersClient from "@/components/panel/admin/sliders/SlidersClient";
import connectToDB from "@/lib/db/connect";
import SiteSettingModel from "@/lib/db/models/SiteSetting";
import { normalizeHomeSettings } from "@/lib/catalog/homeSettings";

export const dynamic = "force-dynamic";

const SlidersPage = async () => {
  await connectToDB();
  const settings = await SiteSettingModel.findOne({ key: "home" }).lean();

  return (
    <Layout>
      <main>
        <SlidersClient
          initialSettings={JSON.parse(
            JSON.stringify(normalizeHomeSettings(settings))
          )}
        />
      </main>
    </Layout>
  );
};

export default SlidersPage;
