import Layout from "@/components/layout/UserPanelLayout";
import Tickets from "@/components/panel/user/tickets/Tickets";
import connectToDB from "@/lib/db/connect";
import { authUser } from "@/lib/auth/auth-server";
import TicketModel from "@/lib/db/models/Ticket";
import { redirect } from "next/navigation";

/* export const dynamic = 'force-dynamic'; */

const page = async () => {
  await connectToDB();
  const user = await authUser();

  if (!user) {
    return redirect("/login");
  }

  const tickets = await TicketModel.find({ user: user._id, isAnswer: false })
    .populate("department", "title")
    .sort({ _id: -1 })
    .lean();

  return (
    <Layout>
      <Tickets tickets={JSON.parse(JSON.stringify(tickets))} />
    </Layout>
  );
};

export default page;


