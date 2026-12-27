import React from "react";
import Layout from "@/components/layout/AdminPanelLayout";
import styles from "@/components/panel/admin/users/table.module.css";
import Table from "@/components/panel/admin/users/Table";
import connectToDB from "@/lib/db/connect";
import UserModel from "@/lib/db/models/User";

const page = async () => {
  await connectToDB();
  const users = await UserModel.find({}).lean();

  return (
    <Layout>
      <main>
        {users.length === 0 ? (
          <p className={styles.empty}>کاربری وجود ندارد</p>
        ) : (
          <Table
            users={JSON.parse(JSON.stringify(users))}
            title="لیست کاربران"
          />
        )}
      </main>
    </Layout>
  );
};

export default page;

