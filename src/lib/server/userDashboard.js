import connectToDB from "@/lib/db/connect";
import TicketModel from "@/lib/db/models/Ticket";
import CommentModel from "@/lib/db/models/Comment";
import WishlistModel from "@/lib/db/models/Wishlist";
import { listPaidOrders } from "@/lib/server/orderInvoice.server";

const toPlain = (value) => JSON.parse(JSON.stringify(value));

export async function getUserDashboard(user) {
  await connectToDB();

  const userId = user._id;
  const ticketFilter = { user: userId, isAnswer: false };

  const [ticketsCount, openTickets, wishesCount, recentTickets, comments, wishes, orders] =
    await Promise.all([
      TicketModel.countDocuments(ticketFilter),
      TicketModel.countDocuments({ ...ticketFilter, hasAnswer: false }),
      WishlistModel.countDocuments({ user: userId }),
      TicketModel.find(ticketFilter)
        .populate("department", "title")
        .sort({ _id: -1 })
        .limit(3)
        .lean(),
      CommentModel.find({ user: userId })
        .populate("product", "name")
        .sort({ date: -1, _id: -1 })
        .limit(4)
        .lean(),
      WishlistModel.find({ user: userId })
        .populate("product", "name price img")
        .sort({ createdAt: -1 })
        .limit(4)
        .lean(),
      listPaidOrders({ userId, phone: user.phone }),
    ]);

  return {
    kpis: {
      orders: orders.length,
      inProgress: orders.filter((order) => order.orderStatus !== "shipped").length,
      wishlist: wishesCount,
      tickets: ticketsCount,
      openTickets,
    },
    tickets: toPlain(recentTickets),
    orders: toPlain(orders.slice(0, 3)),
    comments: comments.map((comment) => ({
      id: String(comment._id),
      product: comment.product?.name || "محصول",
      date: comment.date,
      isAccept: Boolean(comment.isAccept),
    })),
    wishes: wishes
      .filter((row) => row.product)
      .map((row) => ({
        id: String(row._id),
        productId: String(row.product._id),
        name: row.product.name,
        price: row.product.price,
        img: row.product.img || "",
      })),
  };
}
