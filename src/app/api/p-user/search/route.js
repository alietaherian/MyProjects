import connectToDB from "@/lib/db/connect";
import { authUser } from "@/lib/auth/auth-server";
import TicketModel from "@/lib/db/models/Ticket";
import CheckoutModel from "@/lib/db/models/Checkout";
import CommentModel from "@/lib/db/models/Comment";
import WishlistModel from "@/lib/db/models/Wishlist";
import { normalizePhone } from "@/lib/catalog/orderInvoice";

export const dynamic = "force-dynamic";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req) {
  try {
    const user = await authUser();
    if (!user) {
      return Response.json({ message: "لطفا وارد شوید" }, { status: 401 });
    }

    const q = new URL(req.url).searchParams.get("q")?.trim() || "";
    if (q.length < 2) {
      return Response.json({ results: [] });
    }

    await connectToDB();
    const re = new RegExp(escapeRegex(q), "i");
    const phones = [...new Set([user.phone, normalizePhone(user.phone)].filter(Boolean))];
    const owner = phones.length
      ? { $or: [{ user: user._id }, { "customer.phone": { $in: phones } }] }
      : { user: user._id };

    const [tickets, orders, comments, wishes] = await Promise.all([
      TicketModel.find({ user: user._id, isAnswer: false, title: re })
        .select("title")
        .limit(5)
        .lean(),
      CheckoutModel.find({
        status: "paid",
        $and: [
          owner,
          { $or: [{ orderCode: re }, { "items.name": re }, { "customer.name": re }] },
        ],
      })
        .select("orderCode items.name")
        .limit(5)
        .lean(),
      CommentModel.find({ user: user._id, body: re }).select("body").limit(4).lean(),
      WishlistModel.find({ user: user._id }).populate("product", "name").limit(24).lean(),
    ]);

    const wishHits = wishes
      .filter((row) => row.product?.name && re.test(row.product.name))
      .slice(0, 4);

    const results = [
      ...tickets.map((row) => ({
        id: `t:${row._id}`,
        label: row.title,
        group: "تیکت‌ها",
        href: `/p-user/tickets/answer/${row._id}`,
      })),
      ...orders.map((row) => ({
        id: `o:${row._id}`,
        label: row.orderCode || row.items?.[0]?.name || "سفارش",
        group: "سفارش‌ها",
        href: "/p-user/orders",
      })),
      ...comments.map((row) => ({
        id: `c:${row._id}`,
        label: String(row.body || "").slice(0, 56) || "کامنت",
        group: "کامنت‌ها",
        href: "/p-user/comments",
      })),
      ...wishHits.map((row) => ({
        id: `w:${row._id}`,
        label: row.product.name,
        group: "علاقه‌مندی‌ها",
        href: `/product/${row.product._id}`,
      })),
    ];

    return Response.json({ results });
  } catch (err) {
    console.error("User search error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
