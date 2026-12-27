import DataTable from "@/components/panel/user/comments/DataTable";
import Layout from "@/components/layout/UserPanelLayout";
import connectToDB from "@/lib/db/connect";
import CommentModel from "@/lib/db/models/Comment";
import { requireUser } from "@/lib/auth/requireUser";

const page = async () => {
  await connectToDB();
  const user = await requireUser('/p-user/comments');

  const filter = { user: user._id };

  const comments = await CommentModel.find(filter, "-__v")
    .populate("product", "name");

  return (
    <Layout>
      <main>
        <DataTable
          comments={JSON.parse(JSON.stringify(comments))}
          title="لیست کامنت‌ ها"
        />
      </main>
    </Layout>
  );
};

export default page;