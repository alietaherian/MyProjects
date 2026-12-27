import React from "react";
import Layout from "@/components/layout/AdminPanelLayout";
import styles from "@/components/panel/admin/comments/table.module.css";
import Table from "@/components/panel/admin/comments/Table";
import connectToDB from "@/lib/db/connect";
import CommentModel from "@/lib/db/models/Comment";

const page = async () => {
  await connectToDB();           
  const comments = await CommentModel.find({})
    .sort({ _id: -1 })
    .populate("user")            
    .populate("product")            
    .lean();

  return (
    <Layout>
      <main>
        {comments.length === 0 ? (
          <p className={styles.empty}>کامنتی وجود ندارد</p>
        ) : (
          <Table
            comments={JSON.parse(JSON.stringify(comments))}
            title="لیست کامنت‌ ها"
          />
        )}
      </main>
    </Layout>
  );
};

export default page;