import React from "react";
import Layout from "@/components/layout/AdminPanelLayout";
import styles from "@/components/panel/admin/tickets/table.module.css";
import Table from "@/components/panel/admin/tickets/Table";
import connectToDB from "@/lib/db/connect";
import TicketModel from "@/lib/db/models/Ticket";

const page = async () => {
  await connectToDB();

  // دریافت تیکت‌های اصلی (سوالات)
  const mainTickets = await TicketModel.find({ isAnswer: false })
    .sort({ _id: -1 })
    .populate("user", "name email phone")
    .populate("department", "title")
    .lean();

  // برای هر تیکت اصلی، پاسخ‌های مربوط به آن را واکشی کنید
  const ticketsWithAnswers = await Promise.all(
    mainTickets.map(async (ticket) => {
      const answers = await TicketModel.find({
        mainTicket: ticket._id,
        isAnswer: true,
      })
        .populate("user", "name email phone")
        .populate("department", "title")
        .lean();
      return { ...ticket, answers };
    })
  );

  return (
    <Layout>
      <main>
        {ticketsWithAnswers.length === 0 ? (
          <p className={styles.empty}>تیکتی وجود ندارد</p>
        ) : (
          <Table
            tickets={JSON.parse(JSON.stringify(ticketsWithAnswers))}
            title="لیست تیکت‌ها"
          />
        )}
      </main>
    </Layout>
  );
};

export default page;