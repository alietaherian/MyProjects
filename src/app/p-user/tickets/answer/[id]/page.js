import Layout from "@/components/layout/UserPanelLayout";
import styles from "@/styles/p-user/answerTicket.module.css";
import Link from "next/link";
import Answer from "@/components/panel/user/tickets/Answer";
import connectToDB from "@/lib/db/connect";
import TicketModel from "@/lib/db/models/Ticket";
import mongoose from "mongoose";
import { notFound } from "next/navigation";

const page = async ({ params }) => {
  const ticketID = params.id;

  if (!mongoose.Types.ObjectId.isValid(ticketID)) {
    notFound();
  }

  await connectToDB();

  const ticket = await TicketModel.findOne({ _id: ticketID })
    .populate("user", "name")
    .lean();

  if (!ticket) {
    notFound();
  }

  const answerTicket = await TicketModel.findOne({ mainTicket: ticket._id })
    .populate("user", "name")
    .lean(); //  lean اضافه شد

  return (
    <Layout>
      <main className={styles.container}>
        <h1 className={styles.title}>
          <span>{ticket.title}</span> {/*  عنوان واقعی تیکت */}
          <Link href="/p-user/tickets/sendTicket">ارسال تیکت جدید</Link>
        </h1>
        <div className={styles.thread}>
          <Answer type="user" {...JSON.parse(JSON.stringify(ticket))} />
          {answerTicket && (
            <Answer type="admin" {...JSON.parse(JSON.stringify(answerTicket))} />
          )}
          {!answerTicket && (
            <div className={styles.empty}>
              <p>هنوز پاسخی دریافت نکردید</p>
            </div>
          )}
        </div>
      </main>
    </Layout>
  );
};

export default page;