import connectToDB from "@/lib/db/connect";
import { authAdmin } from "@/lib/auth/auth-server";
import ProductModel from "@/lib/db/models/Product";
import UserModel from "@/lib/db/models/User";
import TicketModel from "@/lib/db/models/Ticket";
import CheckoutModel from "@/lib/db/models/Checkout";
import ArticleModel from "@/lib/db/models/Article";
import CategoryModel from "@/lib/db/models/Category";
import DiscountModel from "@/lib/db/models/Discount";
import CommentModel from "@/lib/db/models/Comment";
import { faNum } from "@/lib/format/faNumber";

export const dynamic = "force-dynamic";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req) {
  try {
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    const q = new URL(req.url).searchParams.get("q")?.trim() || "";
    if (q.length < 2) {
      return Response.json({ results: [] });
    }

    await connectToDB();
    const re = new RegExp(escapeRegex(q), "i");

    const [products, users, tickets, orders, articles, categories, discounts, comments] = await Promise.all([
      ProductModel.find({ name: re }).select("name").limit(4).lean(),
      UserModel.find({
        $or: [{ name: re }, { phone: re }, { email: re }],
      })
        .select("name phone role")
        .limit(4)
        .lean(),
      TicketModel.find({ title: re, isAnswer: false }).select("title").limit(4).lean(),
      CheckoutModel.find({
        status: "paid",
        $or: [{ orderCode: re }, { "customer.name": re }, { "customer.phone": re }],
      })
        .select("orderCode customer.name")
        .limit(4)
        .lean(),
      ArticleModel.find({ title: re }).select("title slug").limit(4).lean(),
      CategoryModel.find({ title: re }).select("title").limit(4).lean(),
      DiscountModel.find({ code: re }).select("code percent").limit(4).lean(),
      CommentModel.find({ $or: [{ body: re }, { username: re }] })
        .select("body username")
        .limit(4)
        .lean(),
    ]);

    const results = [
      ...products.map((row) => ({
        id: `p:${row._id}`,
        label: row.name,
        group: "محصولات",
        href: "/p-admin/products",
      })),
      ...categories.map((row) => ({
        id: `c:${row._id}`,
        label: row.title,
        group: "دسته‌بندی‌ها",
        href: "/p-admin/categories",
      })),
      ...users.map((row) => ({
        id: `u:${row._id}`,
        label: `${row.name || "کاربر"} — ${row.phone || ""}`,
        group: "کاربران",
        href: "/p-admin/users",
      })),
      ...tickets.map((row) => ({
        id: `t:${row._id}`,
        label: row.title,
        group: "تیکت‌ها",
        href: "/p-admin/tickets",
      })),
      ...orders.map((row) => ({
        id: `o:${row._id}`,
        label: row.orderCode || row.customer?.name || "سفارش",
        group: "سفارش‌ها",
        href: "/p-admin/orders",
      })),
      ...articles.map((row) => ({
        id: `a:${row._id}`,
        label: row.title,
        group: "مقالات",
        href: "/p-admin/articles",
      })),
      ...discounts.map((row) => ({
        id: `d:${row._id}`,
        label: `${row.code} — ${faNum(row.percent)}٪`,
        group: "تخفیفات",
        href: "/p-admin/discounts",
      })),
      ...comments.map((row) => ({
        id: `cm:${row._id}`,
        label: `${row.username || "کاربر"}: ${String(row.body || "").slice(0, 48)}`,
        group: "کامنت‌ها",
        href: "/p-admin/comments",
      })),
    ];

    return Response.json({ results });
  } catch (err) {
    console.error("Admin search error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
