import connectToDB from "@/lib/db/connect";
import { authAdmin } from "@/lib/auth/auth-server";
import CommentModel from "@/lib/db/models/Comment";
import TicketModel from "@/lib/db/models/Ticket";
import CheckoutModel from "@/lib/db/models/Checkout";
import ContactModel from "@/lib/db/models/Contact";
import ProductModel from "@/lib/db/models/Product";
import UserModel from "@/lib/db/models/User";
import mongoose from "mongoose";
import { faNum } from "@/lib/format/faNumber";

export const dynamic = "force-dynamic";

const idTime = (id) => {
  try {
    if (id?.getTimestamp) return id.getTimestamp();
    return new mongoose.Types.ObjectId(String(id)).getTimestamp();
  } catch {
    return new Date();
  }
};

export async function GET() {
  try {
    const admin = await authAdmin();
    if (!admin) {
      return Response.json({ message: "شما دسترسی به این عملیات ندارید" }, { status: 403 });
    }

    await connectToDB();

    const sinceUserId = mongoose.Types.ObjectId.createFromTime(
      Math.floor((Date.now() - 3 * 24 * 60 * 60 * 1000) / 1000)
    );

    const [comments, tickets, orders, contacts, lowStock, newUsers] = await Promise.all([
      CommentModel.find({ isAccept: false })
        .populate("product", "name")
        .sort({ date: -1 })
        .limit(12)
        .lean(),
      TicketModel.find({ isAnswer: false, hasAnswer: false })
        .populate("user", "name")
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
      CheckoutModel.find({ status: "paid", orderStatus: "requested" })
        .sort({ paidAt: -1, createdAt: -1 })
        .limit(12)
        .lean(),
      ContactModel.find({})
        .sort({ _id: -1 })
        .limit(8)
        .lean(),
      ProductModel.find({ stock: { $lte: 5 } })
        .select("name stock")
        .sort({ stock: 1 })
        .limit(8)
        .lean(),
      UserModel.find({
        _id: { $gte: sinceUserId },
        role: { $ne: "ADMIN" },
      })
        .select("name phone")
        .sort({ _id: -1 })
        .limit(8)
        .lean(),
    ]);

    const items = [];

    comments.forEach((row) => {
      items.push({
        id: `comment:${row._id}`,
        type: "comment",
        title: "کامنت در انتظار تأیید",
        text: `${row.username || "کاربر"} روی «${row.product?.name || "محصول"}» نظر داد`,
        href: "/p-admin/comments",
        at: row.date || idTime(row._id),
        dismissible: false,
      });
    });

    tickets.forEach((row) => {
      items.push({
        id: `ticket:${row._id}`,
        type: "ticket",
        title: "تیکت بدون پاسخ",
        text: `${row.user?.name || "کاربر"}: ${row.title}`,
        href: "/p-admin/tickets",
        at: row.createdAt || idTime(row._id),
        dismissible: false,
      });
    });

    orders.forEach((row) => {
      items.push({
        id: `order:${row._id}`,
        type: "order",
        title: "سفارش جدید",
        text: `${row.customer?.name || "مشتری"} — کد ${row.orderCode || "بدون کد"}`,
        href: "/p-admin/orders",
        at: row.paidAt || row.createdAt || idTime(row._id),
        dismissible: false,
      });
    });

    contacts.forEach((row) => {
      items.push({
        id: `contact:${row._id}`,
        type: "contact",
        title: "پیام تماس با ما",
        text: `${row.name}: ${String(row.message || "").slice(0, 80)}`,
        href: "",
        body: row.message,
        meta: `${row.email || ""} ${row.phone || ""}`.trim(),
        at: idTime(row._id),
        dismissible: true,
      });
    });

    lowStock.forEach((row) => {
      items.push({
        id: `stock:${row._id}`,
        type: "stock",
        title: Number(row.stock) === 0 ? "ناموجود شد" : "موجودی رو به اتمام",
        text: `${row.name} — موجودی ${faNum(row.stock)}`,
        href: "/p-admin/products",
        at: idTime(row._id),
        dismissible: false,
      });
    });

    newUsers.forEach((row) => {
      items.push({
        id: `user:${row._id}`,
        type: "user",
        title: "ثبت‌نام کاربر جدید",
        text: row.name || row.phone || "کاربر",
        href: "/p-admin/users",
        at: idTime(row._id),
        dismissible: true,
      });
    });

    items.sort((a, b) => new Date(b.at) - new Date(a.at));

    return Response.json({
      count: items.filter((item) => !item.dismissible).length,
      items,
    });
  } catch (err) {
    console.error("Admin notifications error:", err);
    return Response.json({ message: "خطای سرور" }, { status: 500 });
  }
}
